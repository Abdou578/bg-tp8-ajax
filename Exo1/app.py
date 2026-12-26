# Exo1 - Multi Page App, vu en slides 19-21 : Flask renvoie une template distincte pour chaque route.
from flask import Flask, render_template
from flaskext.mysql import MySQL

  # Step 1 : Initialisation de Flask (architecture serveur vue aux slides 5-8)
app = Flask(__name__)

  # Step 2 : Initialisation de MySQL (connexion à la base vue aux slides 5-8)
# Ici on crée le connecteur Flask-MySQL (vu en slides 5-8).
mysql = MySQL()

  # Configuration de la base de données (slides 5-8)
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'

  # Step 3 : Initialisation du connecteur Flask-MySQL (slides 5-8)
mysql.init_app(app)

# Route / : Flask sert la page principale, vu en slides 19-21.
@app.route('/')
def index():
    return render_template('index.html')

# Route /getData : SELECT puis rendu HTML, flux serveur vu aux slides 10-12.
@app.route('/getData')
# Ici on définit la route qui lit les données et affiche une nouvelle page (vu en slides 10-12).
def get_data():
    conn = mysql.connect()
    cursor = conn.cursor()
    
    # Ici on demande les enregistrements à MySQL avec SELECT (vu en slides 10-12).
cursor.execute("SELECT * FROM Person")
    
    data = cursor.fetchall()
    
    cursor.close()
    conn.close()

    return render_template('getData.html', data=data)

if __name__ == '__main__':
    app.run(port=5000, debug=True)
