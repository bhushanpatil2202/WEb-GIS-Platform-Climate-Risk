from flask import Flask, render_template, request, jsonify
import psycopg2

app = Flask(__name__)

# =========================
# HOME ROUTE
# =========================
@app.route("/")
def home():
    return render_template("index.html")


# =========================
# GET SPEI STATS
# =========================
@app.route("/get_stats")
def get_stats():
    year = request.args.get("year")
    month = request.args.get("month")

    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="%Bhushan7691",   # ⚠️ change if needed
        host="localhost",
        port="5432"
    )
    cur = conn.cursor()

    cur.execute("""
        SELECT * FROM spei_stats
        WHERE year = %s AND month = %s
    """, (year, month))

    row = cur.fetchone()

    cur.close()
    conn.close()

    if not row:
        return jsonify({"error": "No data found"})

    data = {
        "year": row[0],
        "month": row[1],
        "min": row[2],
        "max": row[3],
        "mean": row[4],
        "Extreme Drought": row[5],
        "Severe Drought": row[6],
        "Moderate Drought": row[7],
        "Near Normal": row[8],
        "Moderately Wet": row[9],
        "Very Wet": row[10],
        "Extremely Wet": row[11]
    }

    return jsonify(data)


# =========================
# GET STATES
# =========================
@app.route("/get_states")
def get_states():
    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="%Bhushan7691",
        host="localhost",
        port="5432"
    )
    cur = conn.cursor()

    cur.execute("SELECT DISTINCT state FROM boundary ORDER BY state")
    states = [row[0] for row in cur.fetchall()]

    cur.close()
    conn.close()

    return jsonify(states)


# =========================
# GET DISTRICTS
# =========================
@app.route("/get_districts")
def get_districts():
    state = request.args.get("state")

    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="%Bhushan7691",
        host="localhost",
        port="5432"
    )
    cur = conn.cursor()

    cur.execute("""
        SELECT DISTINCT district
        FROM boundary
        WHERE state = %s
        ORDER BY district
    """, (state,))

    districts = [row[0] for row in cur.fetchall()]

    cur.close()
    conn.close()

    return jsonify(districts)


# =========================
# GET TEHSILS (BLOCKS)
# =========================
@app.route("/get_tehsils")
def get_tehsils():
    district = request.args.get("district")

    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="%Bhushan7691",
        host="localhost",
        port="5432"
    )
    cur = conn.cursor()

    cur.execute("""
        SELECT DISTINCT block
        FROM boundary
        WHERE district = %s
        ORDER BY block
    """, (district,))

    tehsils = [row[0] for row in cur.fetchall()]

    cur.close()
    conn.close()

    return jsonify(tehsils)


# =========================
# GET VILLAGES
# =========================
@app.route("/get_villages")
def get_villages():
    tehsil = request.args.get("tehsil")

    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="%Bhushan7691",
        host="localhost",
        port="5432"
    )
    cur = conn.cursor()

    cur.execute("""
        SELECT village
        FROM boundary
        WHERE block = %s
        ORDER BY village
    """, (tehsil,))

    villages = [row[0] for row in cur.fetchall()]

    cur.close()
    conn.close()

    return jsonify(villages)

# =========================
# GET VILLAGE GEOMETRY
# =========================
import json

@app.route("/get_geometry")
def get_geometry():
    village = request.args.get("village")

    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="%Bhushan7691",
        host="localhost",
        port="5432"
    )
    cur = conn.cursor()

    cur.execute("""
        SELECT ST_AsGeoJSON(geom)
        FROM boundary
        WHERE village = %s
    """, (village,))

    geom = cur.fetchone()

    cur.close()
    conn.close()

    if not geom:
        return jsonify({"error": "No geometry found"})

    geojson = {
        "type": "Feature",
        "geometry": json.loads(geom[0]),
        "properties": {
            "village": village
        }
    }

    return jsonify(geojson)
# =========================
# RUN APP
# =========================
if __name__ == "__main__":
    app.run(debug=True)