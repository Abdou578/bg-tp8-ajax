// Exo5, vu en slides 32-34, 45-49 et 60-64 : AJAX récupère le JSON et actualise le DOM sans recharger la page.

"use strict";

let lignes = 0;
let total_points = 0;
let persons = [];

// Appelée à l'ouverture de la page.
// Ici on charge les personnes au démarrage de la page, principe SPA vu en slides 32-34.
function init() {
    getPersons();
}

// Actualiser le tableau.
// Ici on actualise le tableau sans recharger la page (vu en slides 32-34).
function actualiser() {
    getPersons();
}

// Récupérer les personnes depuis Flask (GET).
// Ici on prépare la requête AJAX GET vers le service REST (vu en slides 45-49 et 121).
function getPersons() {
    const httpRequest = new XMLHttpRequest();

    httpRequest.open("GET", "/api/persons", true);

    httpRequest.onreadystatechange = function () {
        if (httpRequest.readyState === 4) {
            if (httpRequest.status === 200) {
                const data = JSON.parse(httpRequest.responseText);
                doAfficherPersons(data);
            } else {
                alert("Erreur lors du chargement des personnes.");
                console.error(httpRequest.responseText);
            }
        }
    };

    httpRequest.send();
}

// Afficher les personnes dans le tableau.
// Ici on met à jour le DOM avec les données reçues (vu en slides 43 et 64).
function doAfficherPersons(data) {
    const tbody = document.getElementById("persons");

    // Vider le tableau avant l'affichage.
    tbody.innerHTML = "";

    // Réinitialiser les compteurs.
    lignes = 0;
    total_points = 0;
    persons = data;

    for (const person of persons) {
        doInsert(person.nom, person.prenom, person.points, person.id);
    }

    update_summary();
}

// Créer une ligne du tableau.
function doInsertRowTable(num, nom, prenom, points, id) {
    const tbody = document.getElementById("persons");
    const row = document.createElement("tr");

    row.className = "row";
    row.dataset.id = id;

    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");

    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    col5.append(checkbox);

    col1.className = "col_number";
    col2.className = "col_text";
    col3.className = "col_text";
    col4.className = "col_number";
    col5.className = "col_chkbox";

    row.append(col1, col2, col3, col4, col5);
    tbody.append(row);
}

// Ajouter une personne à l'affichage.
function doInsert(nom, prenom, points, id) {
    lignes++;
    total_points += Number(points);

    doInsertRowTable(lignes, nom, prenom, points, id);

    update_summary();
}

// Mettre à jour les informations sous le tableau.
function update_summary() {
    document.getElementById("p1").innerText =
        lignes + " ligne(s)";

    document.getElementById("p3").innerText =
        "Total point(s) = " + total_points;
}

// Afficher le tableau dans la console.
function consoleTableau() {
    console.table(persons);
}

// Ajouter une personne avec AJAX (POST).
// Ici on prépare la requête POST avec AJAX (vu en slides 45-49 et 121).
function doNewData() {
    const elt_nom = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    const nom = elt_nom.value.trim();
    const prenom = elt_prenom.value.trim();
    const points = elt_points.value;

    if (nom === "" || prenom === "" || points === "") {
        alert("Veuillez remplir tous les champs.");
        return;
    }

    const pointsNumber = Number(points);

    if (!Number.isInteger(pointsNumber) ||
        pointsNumber < 0 || pointsNumber > 20) {
        alert("Les points doivent être un entier entre 0 et 20.");
        return;
    }

    const httpRequest = new XMLHttpRequest();

    httpRequest.open("POST", "/api/persons", true);

    httpRequest.setRequestHeader(
        "Content-Type",
        "application/x-www-form-urlencoded"
    );

    httpRequest.onreadystatechange = function () {
        if (httpRequest.readyState === 4) {
            if (httpRequest.status === 201) {
                elt_nom.value = "";
                elt_prenom.value = "";
                elt_points.value = "";

                // Actualiser le tableau après l'ajout.
                getPersons();
            } else {
                alert("Erreur lors de l'ajout de la personne.");
                console.error(httpRequest.responseText);
            }
        }
    };

    const body =
        "valNom=" + encodeURIComponent(nom) +
        "&valPrenom=" + encodeURIComponent(prenom) +
        "&valPoints=" + encodeURIComponent(pointsNumber);

    httpRequest.send(body);
}


