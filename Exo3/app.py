# Exo3 - API REST, vue en slides 118-123 : les méthodes HTTP réalisent les opérations CRUD.
from flask import Flask, request, jsonify, make_response
import mysql.connector as mysql

app = Flask(__name__)


  # Connexion à la base de données
def connexion():
    return mysql.connect(
        host="localhost",
        user="root",
        password="pass_root",
        database="db_persons"
    )


  # ==============================
  # CONSULTATION : GET (routes et méthodes REST, slides 120-123)
  # ==============================
@app.route('/api/persons', methods=["GET"])
# Ici on définit le endpoint GET de lecture (vu en slides 120-123).
def selectPersons():

    conn = connexion()
    cursor = conn.cursor()

      # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points FROM PERSON")

      # Préparer les données JSON
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    cursor.close()
    conn.close()

    json_data = []

    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    return make_response(jsonify(json_data), 200)


  # ==============================
  # INSERTION : POST (méthodes et codes REST, slides 121-122)
  # ==============================
@app.route('/api/persons', methods=["POST"])
# Ici on définit le endpoint POST de création (vu en slides 121-122).
def insertPerson():

      # Récupération des données du formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

      # Connexion à la BD (slides 5-8)
    conn = connexion()
    cursor = conn.cursor()

      # Requête SQL INSERT
    cursor.execute(
        "INSERT INTO PERSON (nom, prenom, points) VALUES (%s, %s, %s)",
        (nom, prenom, points)
    )

      # Confirmer la requête
    conn.commit()

      # Récupérer l'ID de la personne créée
    new_ID = cursor.lastrowid

    cursor.close()
    conn.close()

    json_data = {"id": int(new_ID)}

    return make_response(jsonify(json_data), 201)


  # ==============================
  # MISE À JOUR : PUT (méthodes et codes REST, slides 121-122)
  # ==============================
@app.route('/api/persons/<string:id>', methods=["PUT"])
# Ici on définit le endpoint PUT qui cible une ressource par id (vu en slides 120-122).
def updatePerson(id):

      # Récupération des données du formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

      # Connexion à la BD (slides 5-8)
    conn = connexion()
    cursor = conn.cursor()

      # Requête SQL UPDATE
    cursor.execute(
        "UPDATE PERSON SET nom=%s, prenom=%s, points=%s WHERE id=%s",
        (nom, prenom, points, id)
    )

      # Confirmer la requête
    conn.commit()

    cursor.close()
    conn.close()

    return make_response("Record updated", 200)


  # ==============================
  # SUPPRESSION : DELETE (méthodes et codes REST, slides 121-123)
  # ==============================
@app.route('/api/persons/<string:id>', methods=["DELETE"])
# Ici on définit le endpoint DELETE qui cible une ressource par id (vu en slides 120-123).
def deletePerson(id):

      # Connexion à la BD (slides 5-8)
    conn = connexion()
    cursor = conn.cursor()

      # Requête SQL DELETE
    cursor.execute("DELETE FROM PERSON WHERE id=%s", (id,))

    conn.commit()

    cursor.close()
    conn.close()

    return make_response("Record deleted", 204)


  # ==============================
  # LANCEMENT DU SERVEUR (slide 123)
  # ==============================
if __name__ == '__main__':
    app.run(debug=True, port=5000)