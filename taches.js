// Initialisation de la liste de courses interactive une fois le DOM prêt
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("nouvelle-tache");
  const btnAjouter = document.getElementById("btn-ajouter");
  const liste = document.getElementById("liste-taches");

  // Interrompt l'exécution si la page courante ne contient pas le bloc du carnet de courses
  if (!input || !btnAjouter || !liste) return;

  // Clé localStorage dédiée pour conserver la liste entre deux visites
  const CLE_STOCKAGE = "boite_a_recettes_liste_courses";
  let aliments = JSON.parse(localStorage.getItem(CLE_STOCKAGE) || "[]");

  // Insertion d'une barre d'outils au-dessus de la liste pour afficher le compteur et le nettoyage
  const barreOutils = document.createElement("div");
  barreOutils.className = "liste-outils";
  liste.parentNode.insertBefore(barreOutils, liste);

  // Persiste l'état courant des articles dans le navigateur
  function sauvegarder() {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(aliments));
  }

  // Reconstruit l'affichage du compteur, des actions groupées et de chaque ligne d'article
  function afficherListe() {
    const restants = aliments.filter((item) => !item.fait).length;
    const faits = aliments.length - restants;

    if (aliments.length === 0) {
      barreOutils.innerHTML = "";
      liste.innerHTML = '<li class="liste-vide">Votre liste de courses est vide pour le moment.</li>';
      return;
    }

    barreOutils.innerHTML = `
      <span class="compteur-courses">${restants} article${restants > 1 ? "s" : ""} à prendre (${aliments.length} au total)</span>
      ${faits > 0 ? '<button type="button" id="btn-vider-faits" class="btn-texte-rouge">Retirer les articles cochés</button>' : ""}
    `;

    liste.innerHTML = aliments
      .map(
        (item, index) => `
        <li class="item-course ${item.fait ? "est-fait" : ""}">
          <label class="label-course">
            <input type="checkbox" data-index="${index}" ${item.fait ? "checked" : ""}>
            <span class="texte-course">${item.nom}</span>
          </label>
          <button type="button" class="btn-supprimer" data-index="${index}" aria-label="Supprimer ${item.nom}">Supprimer</button>
        </li>
      `
      )
      .join("");

    // Branche le nettoyage des articles cochés uniquement lorsque le bouton est présent
    const btnViderFaits = document.getElementById("btn-vider-faits");
    if (btnViderFaits) {
      btnViderFaits.addEventListener("click", () => {
        aliments = aliments.filter((item) => !item.fait);
        sauvegarder();
        afficherListe();
      });
    }
  }

  // Ajoute un nouvel article non coché après vérification du champ texte
  function ajouterAliment() {
    const valeur = input.value.trim();
    if (!valeur) return;

    aliments.push({
      nom: valeur,
      fait: false
    });

    sauvegarder();
    afficherListe();
    input.value = "";
    input.focus();
  }

  // Ajout au clic sur le bouton dédié
  btnAjouter.addEventListener("click", ajouterAliment);

  // Ajout rapide avec la touche Entrée sans recharger la page
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      ajouterAliment();
    }
  });

  // Délégation de changement pour cocher ou décocher un article en conservant l'état
  liste.addEventListener("change", (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
      const idx = Number(e.target.dataset.index);
      if (aliments[idx]) {
        aliments[idx].fait = e.target.checked;
        sauvegarder();
        afficherListe();
      }
    }
  });

  // Délégation de clic pour retirer un article précis de la liste
  liste.addEventListener("click", (e) => {
    if (e.target.matches(".btn-supprimer")) {
      const idx = Number(e.target.dataset.index);
      aliments.splice(idx, 1);
      sauvegarder();
      afficherListe();
    }
  });

  // Premier rendu de la liste au chargement
  afficherListe();
});
