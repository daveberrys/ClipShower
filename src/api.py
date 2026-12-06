import pathlib
from datetime import datetime

from flask import Blueprint, jsonify, request, send_from_directory

bp = Blueprint("api", __name__)

VIDEOS_DIR = pathlib.Path(__file__).resolve().parent.parent / "videos"
FILENAME_DATE_FORMAT = "%Y-%m-%d_%H-%M-%S"

def _recorded_at(path):
    """Prefer the timestamp in the filename, fall back to the file's mtime."""
    try:
        return datetime.strptime(path.stem, FILENAME_DATE_FORMAT)
    except ValueError:
        return datetime.fromtimestamp(path.stat().st_mtime)

@bp.route("/api/get_videos", methods=["GET"])
def get_videos():
    videos = []
    for path in VIDEOS_DIR.iterdir():
        if not path.is_file():
            continue

        stat = path.stat()
        videos.append({
            "name": path.name,
            "date": _recorded_at(path).isoformat(),
            "size": stat.st_size,
        })

    videos.sort(key=lambda video: video["date"], reverse=True)
    return jsonify(videos)

@bp.get("/api/get_video")
def get_video():
    video_file = request.args.get("video_file")
    if not video_file:
        return jsonify({"error": "video_file is required"}), 400

    return send_from_directory(str(VIDEOS_DIR), video_file, conditional=True)