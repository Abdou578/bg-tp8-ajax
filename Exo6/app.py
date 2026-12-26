# Exo6 - REST CRUD, vu en slides 120-123 : méthodes HTTP et réponses adaptées.
 

from flask import Flask, jsonify, render_template, request
import mysql.connector

app = Flask(__name__)

# Ici on prépare les paramètres de connexion MySQL pour accéder aux données (architecture serveur et base de données, vues en slides 5-8).
DB_CONFIG = {
    "host": "localhost",
    "port": 3306,
    "user": "root",
    "password": "pass_root",
    "database": "db_persons"
}


# Ici on ouvre une connexion à MySQL en réutilisant les paramètres définis plus haut.
def get_connection():
    return mysql.connector.connect(**DB_CONFIG)


# Ici on affiche la page HTML principale qui contient le tableau et les formulaires.
@app.route("/")
def index():
    return render_template("index.html")


# Endpoint REST GET : JSON et réponse 200, vus aux slides 120-123.
@app.route("/api/persons", methods=["GET"])
# Ici on répond à GET /api/persons pour demander la liste des personnes (REST, slides 120-122).
# Ici on crée un curseur dictionnaire afin que chaque ligne SQL soit convertie en objet JSON (slides 57-64).
def get_persons():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Ici on lit les colonnes utiles dans la table et on trie les personnes par identifiant.
        cursor.execute(
            "SELECT id, nom, prenom, points FROM person ORDER BY id"
        )
        # Ici on récupère toutes les lignes pour les envoyer au navigateur.
        persons = cursor.fetchall()

        # Ici on transforme la liste en JSON et on indique que la requête a réussi (slides 57-64 et 122).
        return jsonify(persons), 200

    finally:
        cursor.close()
        conn.close()


# Ici on associe POST à la création d’une personne dans la collection (slides 120-121).
@app.route("/api/persons", methods=["POST"])
# Ici on lit les champs envoyés par le formulaire AJAX du navigateur.
def add_person():
    nom = request.form.get("valNom")
    prenom = request.form.get("valPrenom")
    points = request.form.get("valPoints")

    # Ici on refuse la demande si un champ obligatoire est absent.
    if not nom or not prenom or points is None:
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400

    try:
        # Ici on convertit les points en entier puis on vérifie la plage autorisée.
        points = int(points)

        if points < 0 or points > 20:
            return jsonify({"error": "Les points doivent être entre 0 et 20"}), 400

        conn = get_connection()
        cursor = conn.cursor()

        try:
            # Ici on calcule un nouvel identifiant à partir du plus grand identifiant existant.
            cursor.execute("SELECT COALESCE(MAX(id), 0) + 1 FROM person")
            new_id = cursor.fetchone()[0]

            # Ici on insère la nouvelle personne avec des paramètres SQL séparés.
            cursor.execute(
                """
                INSERT INTO person (id, nom, prenom, points)
                VALUES (%s, %s, %s, %s)
                """,
                (new_id, nom, prenom, points)
            )

            # Ici on valide l’insertion dans la base avant de répondre au navigateur.
            conn.commit()

            # Ici le statut 201 confirme que la ressource a été créée (slide 122).
            return jsonify({"id": new_id}), 201

        finally:
            cursor.close()
            conn.close()

    # Ici on renvoie une erreur compréhensible si les points ne sont pas un entier.
    except ValueError:
        return jsonify({"error": "Les points doivent être un nombre entier"}), 400

    except mysql.connector.Error as error:
        return jsonify({"error": str(error)}), 500


# Ici on associe PUT à la modification d’une personne identifiée dans l’URL (slides 120-121).
@app.route("/api/persons/<int:person_id>", methods=["PUT"])
# Ici on lit les nouvelles valeurs transmises par le formulaire d’édition.
def update_person(person_id):
    nom = request.form.get("valNom")
    prenom = request.form.get("valPrenom")
    points = request.form.get("valPoints")

    # Ici on vérifie que les trois nouvelles valeurs ont été envoyées.
    if not nom or not prenom or points is None:
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400

    try:
        # Ici on vérifie que les points reçus sont un entier compris entre 0 et 20.
        points = int(points)

        if points < 0 or points > 20:
            return jsonify({"error": "Les points doivent être entre 0 et 20"}), 400

        conn = get_connection()
        cursor = conn.cursor()

        try:
            # Ici on met à jour uniquement la ligne dont l’identifiant correspond à l’URL.
            cursor.execute(
                """
                UPDATE person
                SET nom = %s, prenom = %s, points = %s
                WHERE id = %s
                """,
                (nom, prenom, points, person_id)
            )

            # Ici on enregistre la modification dans la base.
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


# Ici on associe DELETE à la suppression de la personne dont l’identifiant est dans l’URL (slides 120-121).
@app.route("/api/persons/<int:person_id>", methods=["DELETE"])
# Ici on prépare une requête de suppression pour une seule personne.
def delete_person(person_id):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        # Ici on supprime la ligne ciblée avec un paramètre SQL pour transmettre l’identifiant.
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
