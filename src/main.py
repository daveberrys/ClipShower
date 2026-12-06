import json
import pathlib
import os

import flask as f
from database.ex import db
from database import models  # makes sure the tables get registered
from dbcall import bp

BASE_DIR = pathlib.Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
PAGES_DIR = FRONTEND_DIR / "pages"

app = f.Flask(__name__, static_folder=str(FRONTEND_DIR), static_url_path="/static")
app.config["SQLALCHEMY_DATABASE_URI"] = (
    f"sqlite:///{os.path.join(BASE_DIR, 'instance', 'flaskislit.sqlite')}"
)
db.init_app(app)

instance_dir = BASE_DIR / "instance"
instance_dir.mkdir(exist_ok=True)

with app.app_context():
    db.create_all()

app.register_blueprint(bp)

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

@app.get("/routes.js")
def routes():
    """This function sends the map of urls to their page modules to the browser."""
    routes_map = build_routes(PAGES_DIR)
    script = "window.PAGES = " + json.dumps(routes_map) + ";"
    return f.Response(script, mimetype="text/javascript")

@app.get("/")
def home():
    """This function serves the main page shell."""
    return f.send_from_directory(FRONTEND_DIR, "index.html")

@app.get("/<path:page_path>")
def spa_catch_all(page_path):
    """This function serves the page shell for every url so the router can render it."""
    return f.send_from_directory(FRONTEND_DIR, "index.html")


if __name__ == "__main__":
    app.run(debug=True)