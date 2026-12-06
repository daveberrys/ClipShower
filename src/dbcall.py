from flask import Blueprint, jsonify, request

from database.ex import db
from database.models import ThingILike

bp = Blueprint("dbcall", __name__)

@bp.route("/api/thingilike/")
def get_things_i_like():
    things = db.session.query(ThingILike).all()
    return jsonify([thing.to_dict() for thing in things])

@bp.route("/api/thingilike/change", methods=["POST"])
def change_things_i_like():
    data = request.get_json()
    op = data["type"]

    if op == "add":
        thing = ThingILike(name=data.get("title", ""))
        db.session.add(thing)
        db.session.commit()
        return jsonify(thing.to_dict())

    if op == "delete":
        thing = db.session.get(ThingILike, data.get("id"))
        if thing is None:
            return "thing not found", 404
        db.session.delete(thing)
        db.session.commit()
        return "deleted", 200

    return "unknown operation", 400