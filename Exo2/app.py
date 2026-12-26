# Exo2 - SPA et AJAX, vus en slides 32-34 et 43-49 : /getData renvoie le JSON demandé par le navigateur.

from flask import Flask, render_template
import mysql.connector
import json

app = Flask(__name__)

  # Connexion à la base de données db_persons (architecture vue aux slides 5-8)
def getConnection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="pass_root",
        database="db_persons"
    )

  # Route principale : afficher index.html (SPA vue aux slides 32-34)
@app.route('/')
def index():
    return render_template("index.html")

  # Route AJAX : retourner les données sous format JSON (slides 43-49 et 57-64)
@app.route('/getData')
# Ici on définit la route AJAX de consultation (vu en slides 43-49).
def doGetData():

      # Connexion à la base de données
    conn = getConnection()
    cursor = conn.cursor()

      # Requête SQL SELECT (lecture côté serveur, slides 10-12)
    cursor.execute("SELECT id, nom, prenom, points FROM PERSON")

      # Récupération des données
    data = cursor.fetchall()

      # Récupération des noms des colonnes
    row_headers = [x[0] for x in cursor.description]

    cursor.close()
    conn.close()

      # Transformer les données en liste de dictionnaires pour JSON.parse côté client (slides 60-64)
    json_data = []

    for result in data:
        json_data.append(dict(zip(row_headers, result)))

      # Retourner les données sous format JSON
    # Ici on sérialise et renvoie les données JSON au navigateur (vu en slides 57-64).
return json.dumps(json_data)

  # Lancement du serveur Flask
if __name__ == '__main__':
    app.run(debug=True, port=5000)
