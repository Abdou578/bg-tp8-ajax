# Exo5 - SPA vue en slides 32-34 utilisant les routes REST vues en slides 120-123.
 

from flask import Flask, jsonify, render_template, request
import mysql.connector

app = Flask(__name__)

  # Connexion à la base de données
DB_CONFIG = {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "pass_root",
    "database": "db_persons"
}


def get_connection():
    return mysql.connector.connect(**DB_CONFIG)


  # Page principale
@app.route("/")
def index():
    return render_template("index.html")


  # GET : récupérer toutes les personnes (slides 120-123)
@app.route("/api/persons", methods=["GET"])
# Ici on renvoie les personnes en JSON avec le statut 200 (vu en slides 57-64 et 122).
def get_persons():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT id, nom, prenom, points FROM person ORDER BY id"
        )
        persons = cursor.fetchall()

        return jsonify(persons), 200

    finally:
        cursor.close()
        conn.close()


  # POST : ajouter une personne (slides 120-122)
@app.route("/api/persons", methods=["POST"])
# Ici on traite POST et renvoie le statut 201 après insertion (vu en slides 121-122).
def add_person():
    nom = request.form.get("valNom")
    prenom = request.form.get("valPrenom")
    points = request.form.get("valPoints")

    if not nom or not prenom or points is None:
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400

    try:
        points = int(points)

        if points < 0 or points > 20:
            return jsonify({"error": "Les points doivent être entre 0 et 20"}), 400

        conn = get_connection()
        cursor = conn.cursor()

        try:
              # Générer un nouvel identifiant
            cursor.execute("SELECT COALESCE(MAX(id), 0) + 1 FROM person")
            new_id = cursor.fetchone()[0]

            cursor.execute(
                """
                INSERT INTO person (id, nom, prenom, points)
                VALUES (%s, %s, %s, %s)
                """,
                (new_id, nom, prenom, points)
            )

            conn.commit()

            return jsonify({"id": new_id}), 201

        finally:
            cursor.close()
            conn.close()

    except ValueError:
        return jsonify({"error": "Les points doivent être un nombre entier"}), 400

    except mysql.connector.Error as error:
        return jsonify({"error": str(error)}), 500


  # PUT : modifier une personne (slides 120-122)
@app.route("/api/persons/<int:person_id>", methods=["PUT"])
# Ici on traite PUT pour modifier la ressource ciblée par id (vu en slides 120-122).
def update_person(person_id):
    nom = request.form.get("valNom")
    prenom = request.form.get("valPrenom")
    points = request.form.get("valPoints")

    if not nom or not prenom or points is None:
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400

    try:
        points = int(points)

        if points < 0 or points > 20:
            return jsonify({"error": "Les points doivent être entre 0 et 20"}), 400

        conn = get_connection()
        cursor = conn.cursor()

        try:
            cursor.execute(
                """
                UPDATE person
                SET nom = %s, prenom = %s, points = %s
                WHERE id = %s
                """,
                (nom, prenom, points, person_id)
            )

            conn.commit()

            if cursor.rowcount == 0:
                return jsonify({"error": "Personne introuvable"}), 404

            return jsonify({"message": "Personne modifiée"}), 200

        finally:
            cursor.close()
            conn.close()

    except ValueError:
        return jsonify({"error": "Les points doivent être un nombre entier"}), 400

    except mysql.connector.Error as error:
        return jsonify({"error": str(error)}), 500


  # DELETE : supprimer une personne (slides 120-123)
@app.route("/api/persons/<int:person_id>", methods=["DELETE"])
# Ici on traite DELETE pour supprimer la ressource ciblée par id (vu en slides 120-123).
def delete_person(person_id):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "DELETE FROM person WHERE id = %s",
            (person_id,)
        )

        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({"error": "Personne introuvable"}), 404

        return "", 204

    except mysql.connector.Error as error:
        return jsonify({"error": str(error)}), 500

    finally:
        cursor.close()
        conn.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)
