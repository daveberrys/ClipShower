import json
import os
import pathlib
from datetime import datetime

import flask as f
from markupsafe import escape

from api import bp, find_video, video_dimensions, video_info

BASE_DIR = pathlib.Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
PAGES_DIR = FRONTEND_DIR / "pages"

app = f.Flask(__name__, static_folder=str(FRONTEND_DIR), static_url_path="/static")
app.register_blueprint(bp)

DEFAULT_DESCRIPTION = "Another way to share your clips."

EMBED_TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ name }} - ClipShower</title>
<style>
    html, body { height: 100%; margin: 0; background: #000; }
    video { display: block; width: 100%; height: 100%; object-fit: contain; }
</style>
</head>
<body>
<video controls autoplay playsinline src="{{ src }}"></video>
</body>
</html>"""

def build_routes(pages_dir):
    """
    This function scans every .js file inside pages_dir and maps it to a url.

    Arguments:
        pages_dir: pathlib.Path -> the directory holding the page files

    Returns:
        dict[str, str] -> a map of url paths to their page module urls
    """
    routes = {}
    for js_file in pages_dir.rglob("*.js"):
        relative_path = js_file.relative_to(pages_dir)

        if relative_path.name == "index.js":
            parent = relative_path.parent.as_posix()
            url_path = "/" + parent.strip("/") if parent != "." else "/"
        else:
            url_path = "/" + relative_path.with_suffix("").as_posix()

        routes[url_path] = f"/static/pages/{relative_path.as_posix()}"

    return routes

def _format_size(size):
    value = float(size)
    for unit in ("B", "KB", "MB", "GB"):
        if value < 1024 or unit == "GB":
            return f"{value:.0f} {unit}" if unit == "B" else f"{value:.1f} {unit}"
        value /= 1024

def _social_meta():
    """Build Open Graph / Twitter tags so shared links unfurl with the video."""
    page_url = escape(f.request.url)
    video_path = find_video(f.request.args.get("video"))

    if video_path is None:
        return "\n".join([
            '<meta property="og:title" content="ClipShower">',
            f'<meta property="og:description" content="{DEFAULT_DESCRIPTION}">',
            '<meta property="og:type" content="website">',
            f'<meta property="og:url" content="{page_url}">',
            '<meta name="twitter:card" content="summary">',
        ])

    info = video_info(video_path)
    recorded = datetime.fromisoformat(info["date"]).strftime("%Y-%m-%d %H:%M")
    title = escape(video_path.name)
    description = escape(f"Recorded {recorded} - {_format_size(info['size'])}")

    video_src = f.url_for(
        "api.serve_video", video_file=video_path.name, _external=True
    )
    thumbnail_src = f.url_for(
        "static", filename="assets/og-default.png", _external=True
    )
    embed_src = f.url_for("embed", video=video_path.name, _external=True)

    width, height = video_dimensions(str(video_path)) or (1280, 720)
    thumbnail_width = 1200
    thumbnail_height = 630

    tags = [
        f'<meta property="og:title" content="{title}">',
        f'<meta property="og:description" content="{description}">',
        '<meta property="og:type" content="video.other">',
        '<meta property="og:site_name" content="ClipShower">',
        f'<meta property="og:url" content="{page_url}">',
        f'<meta property="og:video" content="{escape(video_src)}">',
        '<meta property="og:video:type" content="video/mp4">',
        f'<meta property="og:video:width" content="{width}">',
        f'<meta property="og:video:height" content="{height}">',
        f'<meta property="og:image" content="{escape(thumbnail_src)}">',
        f'<meta property="og:image:width" content="{thumbnail_width}">',
        f'<meta property="og:image:height" content="{thumbnail_height}">',
        f'<meta property="og:image:alt" content="{title}">',
        '<meta name="twitter:card" content="player">',
        f'<meta name="twitter:title" content="{title}">',
        f'<meta name="twitter:description" content="{description}">',
        f'<meta name="twitter:image" content="{escape(thumbnail_src)}">',
        f'<meta name="twitter:player" content="{escape(embed_src)}">',
        f'<meta name="twitter:player:width" content="{width}">',
        f'<meta name="twitter:player:height" content="{height}">',
        f'<meta name="twitter:player:stream" content="{escape(video_src)}">',
        '<meta name="twitter:player:stream:content_type" content="video/mp4">',
    ]

    if f.request.is_secure:
        tags.insert(
            7,
            f'<meta property="og:video:secure_url" content="{escape(video_src)}">',
        )

    return "\n".join(tags)

def _render_page():
    page = (FRONTEND_DIR / "index.html").read_text(encoding="utf-8")
    return page.replace("<!-- social-meta -->", _social_meta())

@app.get("/routes.js")
def routes():
    """This function sends the map of urls to their page modules to the browser."""
    routes_map = build_routes(PAGES_DIR)
    script = "window.PAGES = " + json.dumps(routes_map) + ";"
    return f.Response(script, mimetype="text/javascript")

@app.get("/")
def home():
    """This function serves the main page shell."""
    return f.Response(_render_page(), mimetype="text/html")

@app.get("/embed")
def embed():
    """A bare player page that can be iframed anywhere."""
    video_path = find_video(f.request.args.get("video"))
    if video_path is None:
        f.abort(404)

    video_src = f.url_for("api.serve_video", video_file=video_path.name)
    return f.render_template_string(
        EMBED_TEMPLATE,
        name=escape(video_path.name),
        src=escape(video_src),
    )

@app.get("/<path:page_path>")
def spa_catch_all(page_path):
    """This function serves the page shell for every url so the router can render it."""
    return f.Response(_render_page(), mimetype="text/html")

if __name__ == "__main__":
    debug = os.environ.get("FLASK_DEBUG", "1") not in ("0", "false", "False")
    port = int(os.environ.get("PORT", "25477"))
    app.run(debug=debug, port=port, host="0.0.0.0")