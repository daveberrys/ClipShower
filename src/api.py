import functools
import json
import pathlib
import subprocess
from datetime import datetime

from flask import Blueprint, abort, jsonify, request, send_from_directory

bp = Blueprint("api", __name__)

BASE_DIR = pathlib.Path(__file__).resolve().parent.parent
VIDEOS_DIR = BASE_DIR / "videos"
THUMBNAILS_DIR = BASE_DIR / "thumbnails"
FILENAME_DATE_FORMAT = "%Y-%m-%d_%H-%M-%S"

def find_video(name):
    """Return the path for a plain video filename, or None if it is unknown."""
    if not name or pathlib.PurePath(name).name != name:
        return None

    path = VIDEOS_DIR / name
    return path if path.is_file() else None

def _recorded_at(path):
    """Prefer the timestamp in the filename, fall back to the file's mtime."""
    try:
        return datetime.strptime(path.stem, FILENAME_DATE_FORMAT)
    except ValueError:
        return datetime.fromtimestamp(path.stat().st_mtime)

def video_info(path):
    stat = path.stat()
    return {
        "name": path.name,
        "date": _recorded_at(path).isoformat(),
        "size": stat.st_size,
    }

@functools.lru_cache(maxsize=256)
def video_dimensions(path_str):
    """Return (width, height) for a video, or None if ffprobe cannot tell."""
    try:
        result = subprocess.run(
            [
                "ffprobe",
                "-v", "error",
                "-select_streams", "v:0",
                "-show_entries", "stream=width,height",
                "-of", "json",
                path_str,
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        streams = json.loads(result.stdout).get("streams") or []
        if streams:
            return int(streams[0]["width"]), int(streams[0]["height"])
    except (subprocess.CalledProcessError, ValueError, KeyError):
        pass

    return None

@bp.route("/api/get_videos", methods=["GET"])
def get_videos():
    videos = []
    for path in VIDEOS_DIR.iterdir():
        if not path.is_file():
            continue

        videos.append(video_info(path))

    videos.sort(key=lambda video: video["date"], reverse=True)
    return jsonify(videos)

@bp.get("/api/get_video")
def get_video():
    video_file = request.args.get("video_file")
    if find_video(video_file) is None:
        return jsonify({"error": "unknown video"}), 404

    return send_from_directory(str(VIDEOS_DIR), video_file, conditional=True)

@bp.get("/videos/<path:video_file>")
def serve_video(video_file):
    if find_video(video_file) is None:
        abort(404)

    return send_from_directory(str(VIDEOS_DIR), video_file, conditional=True)

@bp.get("/thumbnails/<stem>.jpg")
def get_thumbnail(stem):
    video = find_video(f"{stem}.mp4")
    if video is None:
        abort(404)

    thumbnail = THUMBNAILS_DIR / f"{stem}.jpg"
    if not thumbnail.is_file():
        THUMBNAILS_DIR.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel", "error",
                "-i", str(video),
                "-frames:v", "1",
                "-vf", "scale=1200:-2",
                str(thumbnail),
            ],
            check=True,
        )

    return send_from_directory(
        str(THUMBNAILS_DIR), thumbnail.name, mimetype="image/jpeg"
    )