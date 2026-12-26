// Exo2, vu en slides 45-49 et 60-64 : XMLHttpRequest reçoit le JSON, qui est parsé puis inséré dans le DOM.

// Ici on définit la fonction du bouton pour démarrer AJAX (vu en slides 45-47).
function getData() {

    // Etape 1 : J'instancie l'objet XMLHttpRequest
    // Ici on crée un objet pour envoyer la requête HTTP (vu en slide 46).
var httpRequest = new XMLHttpRequest();

    // Etape 2 : Je paramètre ma requête HTTP
    // Méthode = GET
    // Route = /getData
    httpRequest.open("GET", "/getData", true);

    // Etape 3 : Préciser quoi faire une fois que la réponse arrive
    httpRequest.onreadystatechange = doAfficherData;

    // Etape 4 : Envoyer la requête
    httpRequest.send();

    // Fonction pour afficher les données
    function doAfficherData() {

        // Etape 1 : Vérifier que la requête est terminée
        if (httpRequest.readyState == XMLHttpRequest.DONE) {

            // Etape 2 : Traiter la réponse
            if (httpRequest.status == 200) {

                // Etape 3 : Extraire le contenu de la réponse JSON
                var reponse = httpRequest.responseText;

                // Etape 4 : Parser le JSON en tableau JS
                // Ici on convertit le texte JSON en tableau JavaScript (vu en slides 60-64).
var persons = JSON.parse(reponse);

                // Etape 5 : Créer un tableau HTML
                var table = createTable();

                // Etape 6 : Parcourir les personnes
                // et insérer chaque personne dans le tableau
                for (var person of persons) {
                    insertRow(person, table);
                }

                // Ajouter le tableau dans la page HTML
                document.body.appendChild(table);

            } else {

                // Données non reçues
                alert("Petit soucie");
            }
        }
    }
}

// Fonction createTable()
// Ici on crée les éléments du tableau dans le DOM (vu en slides 43 et 64).
function createTable() {

    // Vérifier si le tableau existe déjà
    // Si oui, le supprimer
    if (typeof table !== 'undefined') {
        table.remove();
    }

    // Création d'un tableau
    table = document.createElement("table");
    table.setAttribute("border", 1);

    // Création d'une ligne
    var row = document.createElement("tr");

    // Création des entêtes
    var th_id = document.createElement("th");
    var th_nom = document.createElement("th");
    var th_prenom = document.createElement("th");
    var th_points = document.createElement("th");

    // Définition du texte des entêtes
    th_id.innerText = "Id";
    th_nom.innerText = "Nom";
    th_prenom.innerText = "Prénom";
    th_points.innerText = "Points";

    // Ajouter les entêtes à la ligne
    row.append(th_id);
    row.append(th_nom);
    row.append(th_prenom);
    row.append(th_points);

    // Ajouter la ligne au tableau
    table.append(row);

    return table;
}

// Fonction insertRow()
// Ici on insère les champs de chaque personne dans une ligne du DOM (vu en slide 64).
function insertRow(person, table) {

    // Création d'une ligne
    var row = document.createElement("tr");

    // Création des colonnes
    var td_id = document.createElement("td");
    var td_nom = document.createElement("td");
    var td_prenom = document.createElement("td");
    var td_points = document.createElement("td");

    // Affectation des données de la personne
    td_id.innerText = person["id"];
    td_nom.innerText = person["nom"];
    td_prenom.innerText = person["prenom"];
    td_points.innerText = person["points"];

    // Ajouter les colonnes à la ligne
    row.append(td_id);
    row.append(td_nom);
    row.append(td_prenom);
    row.append(td_points);

    // Ajouter la ligne au tableau
    table.append(row);
}
