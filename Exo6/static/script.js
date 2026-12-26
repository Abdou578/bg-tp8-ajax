// Exo6, vu en slides 45-49 et 120-123 : XMLHttpRequest envoie les méthodes REST sans recharger la page.

"use strict";

let lignes = 0;
let total_points = 0;
let persons = [];

// Appelée à l'ouverture de la page.
function init() {
    getPersons();
}

// Ici on redemande les données au serveur pour actualiser le tableau sans recharger la page (slides 32-34).
function actualiser() {
    getPersons();
}

// Ici on crée l’objet XMLHttpRequest qui permet au navigateur de communiquer avec Flask (slides 43 et 46).
// Ici on envoie GET à la route REST et on attend la liste des personnes au format JSON (slides 47, 49 et 120-122).
function getPersons() {
    const httpRequest = new XMLHttpRequest();

    // Ici on prépare une requête GET asynchrone vers la ressource persons.
    httpRequest.open("GET", "/api/persons", true);

    httpRequest.onreadystatechange = function () {
        // Ici on attend la fin de la réponse avant de lire son statut et son contenu.
        if (httpRequest.readyState === 4) {
            if (httpRequest.status === 200) {
                // Ici on convertit le texte JSON reçu en données JavaScript (slides 60-64).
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

// Ici on met à jour le DOM côté client sans recharger toute la page (SPA, slides 32-34 et 64).
function doAfficherPersons(data) {
    const tbody = document.getElementById("persons");

    // Vider le tableau avant l'affichage.
    tbody.innerHTML = "";

    // Ici on remet les compteurs à zéro avant de recalculer le résumé.
    lignes = 0;
    total_points = 0;
    persons = data;

    // Ici on parcourt les personnes reçues et on ajoute une ligne pour chacune.
    for (const person of persons) {
        doInsert(person.nom, person.prenom, person.points, person.id);
    }

    update_summary();
}

// Ici on construit les cellules de la ligne directement dans le DOM (slides 43 et 64).
function doInsertRowTable(num, nom, prenom, points, id) {
    const tbody = document.getElementById("persons");
    const row = document.createElement("tr");

    row.className = "row";
    // Ici on garde l’identifiant dans la ligne pour retrouver la ressource lors de Edit ou Delete.
    row.dataset.id = id;

    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");
    const col6 = document.createElement("td");

    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Ici on crée la case de sélection utilisée pour choisir les lignes à supprimer.
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    col5.append(checkbox);
    // Ici on ajoute un bouton Edit pour ouvrir le formulaire de cette ligne (DOM vu en slides 43 et 64).
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn_row_edit";
    editButton.innerText = "Edit";
    editButton.addEventListener("click", function () {
        editRow(id);
    });
    col6.append(editButton);

    col1.className = "col_number";
    col2.className = "col_text";
    col3.className = "col_text";
    col4.className = "col_number";
    col5.className = "col_chkbox";
    col6.className = "col_edit";

    // Ici on assemble les cellules puis on ajoute la ligne au tableau de la page.
    row.append(col1, col2, col3, col4, col5, col6);
    tbody.append(row);
}

// Ajouter une personne à l'affichage.
function doInsert(nom, prenom, points, id) {
    lignes++;
    total_points += Number(points);

    doInsertRowTable(lignes, nom, prenom, points, id);

    update_summary();
}

// Ici on affiche le nombre de lignes et le total des points calculés côté navigateur.
function update_summary() {
    document.getElementById("p1").innerText =
        lignes + " ligne(s)";

    document.getElementById("p3").innerText =
        "Total point(s) = " + total_points;
}

// Ici on affiche les personnes reçues sous forme de tableau dans la console du navigateur.
function consoleTableau() {
    console.table(persons);
}

// Ici on cherche la personne par id et on préremplit le formulaire (slide 120 pour la ressource ciblée).
function editRow(id) {
    // Ici on retrouve dans les données chargées la personne correspondant à la ligne choisie.
    const person = persons.find(function (item) {
        return Number(item.id) === Number(id);
    });
    if (!person) return;

    // Ici on masque le formulaire d’ajout et on montre celui de modification.
    document.querySelector(".form_group").hidden = true;
    document.getElementById("edit_container").hidden = false;
    document.getElementById("edit_id").value = person.id;
    document.getElementById("edit_nom").value = person.nom;
    document.getElementById("edit_prenom").value = person.prenom;
    document.getElementById("edit_points").value = person.points;
}

// Ici on ferme le formulaire d’édition et on réaffiche celui d’ajout.
function annulerEdit() {
    document.getElementById("edit_container").hidden = true;
    document.querySelector(".form_group").hidden = false;
}

// Ici on envoie la modification au serveur avec PUT et on recharge le tableau après le statut 200 (slides 121-122).
function doEditData() {
    // Ici on lit les valeurs saisies puis on vérifie les champs avant de contacter le serveur.
    const id = document.getElementById("edit_id").value;
    const nom = document.getElementById("edit_nom").value.trim();
    const prenom = document.getElementById("edit_prenom").value.trim();
    const points = document.getElementById("edit_points").value;
    // Ici on convertit les points en nombre pour vérifier leur format et leur plage.
    const pointsNumber = Number(points);

    // Ici on empêche l’envoi si un champ obligatoire est vide.
    if (!nom || !prenom || points === "") {
        alert("Veuillez remplir tous les champs.");
        return;
    }
    // Ici on applique dans le navigateur la même règle de points que dans Flask.
    if (!Number.isInteger(pointsNumber) || pointsNumber < 0 || pointsNumber > 20) {
        alert("Les points doivent être un entier entre 0 et 20.");
        return;
    }

    // Ici on prépare PUT, la méthode REST utilisée pour modifier la personne ciblée par son id (slides 120-122).
    const request = new XMLHttpRequest();
    request.open("PUT", "/api/persons/" + encodeURIComponent(id), true);
    // Ici on précise que le corps contient des champs de formulaire encodés.
    request.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    request.onreadystatechange = function () {
        if (request.readyState === 4) {
            if (request.status === 200) {
                annulerEdit();
                getPersons();
            } else {
                alert("Erreur lors de la modification de la personne.");
                console.error(request.responseText);
            }
        }
    };
    // Ici on envoie les nouvelles valeurs; le statut 200 confirme la mise à jour (slide 122).
    request.send("valNom=" + encodeURIComponent(nom) +
        "&valPrenom=" + encodeURIComponent(prenom) +
        "&valPoints=" + encodeURIComponent(pointsNumber));
}
// Ici on vérifie les champs, puis on envoie POST pour créer une personne (slides 47 et 120-122).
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

    // Ici on convertit et valide les points avant l’envoi vers Flask.
    const pointsNumber = Number(points);

    if (!Number.isInteger(pointsNumber) ||
        pointsNumber < 0 || pointsNumber > 20) {
        alert("Les points doivent être un entier entre 0 et 20.");
        return;
    }

    const httpRequest = new XMLHttpRequest();

    // Ici on envoie POST vers la collection persons pour créer une ressource (slide 121).
    httpRequest.open("POST", "/api/persons", true);

    // Ici on indique au serveur le format des champs envoyés dans le corps HTTP.
    httpRequest.setRequestHeader(
        "Content-Type",
        "application/x-www-form-urlencoded"
    );

    httpRequest.onreadystatechange = function () {
        if (httpRequest.readyState === 4) {
            // Ici on vérifie le statut 201 qui signale que Flask a créé la personne (slide 122).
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

    // Ici on encode les champs pour les transmettre comme un formulaire HTTP.
    const body =
        "valNom=" + encodeURIComponent(nom) +
        "&valPrenom=" + encodeURIComponent(prenom) +
        "&valPoints=" + encodeURIComponent(pointsNumber);

    // Ici on envoie le corps de la requête puis le tableau sera relu depuis le serveur.
    httpRequest.send(body);
}

// Ici on récupère les cases cochées et on prépare une requête DELETE par personne (slides 120-122).
function deleteRow() {
    const checked = document.querySelectorAll(
        "#persons .col_chkbox input[type='checkbox']:checked"
    );

    if (checked.length === 0) {
        alert("Sélectionnez au moins une ligne !");
        return;
    }
    if (!confirm("Voulez-vous supprimer les personnes sélectionnées ?")) return;

    // Ici on récupère l’identifiant de chaque ligne cochée pour cibler les ressources REST.
    const ids = Array.from(checked).map(function (checkbox) {
        return checkbox.closest("tr").dataset.id;
    });

    // Ici on supprime les identifiants un par un et on recharge le tableau à la fin.
    function deleteNext(index) {
        // Ici, quand toutes les suppressions sont finies, on recharge les données affichées.
        if (index >= ids.length) {
            getPersons();
            return;
        }
        // Ici on envoie DELETE à la route de la personne sélectionnée (slides 120-122).
        const httpRequest = new XMLHttpRequest();
        httpRequest.open("DELETE", "/api/persons/" + ids[index], true);
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4) {
                // Ici le statut 204 indique que la suppression a réussi sans contenu de réponse (slide 122).
                if (httpRequest.status === 204) {
                    deleteNext(index + 1);
                } else {
                    alert("Erreur lors de la suppression de l’ID " + ids[index]);
                    console.error(httpRequest.responseText);
                    getPersons();
                }
            }
        };
        httpRequest.send();
    }
    deleteNext(0);
}