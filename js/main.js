// Point d'entrée : charge les données et lance tous les graphiques
import { chargerDonnees } from "./commun.js";
import * as os from "./systemeExploitationParMetier.js";
import * as cloud from "./revenuMoyenParPlateformesCloud.js";
import * as experience from "./revenuMoyenParAnneeExperience.js";
import * as etudes from "./revenuMoyenParNiveauEtudes.js";
import * as frameworks from "./revenuMoyenParFrameworksDeveloppementWeb.js";
import * as communication from "./outilsDeCommunicationParMetier.js";

// Pour un nouveau graphique : l'importer ci-dessus et l'ajouter à cette liste
const graphiques = [os, cloud, experience, etudes, frameworks, communication];

// Éléments de la page utilisés au démarrage
const listeContinent = document.getElementById("continent");
const etat = document.getElementById("etat");

try {
    // Chargement des données, puis initialisation de chaque graphique
    // (chaque module renvoie une fonction pour se mettre à jour)
    const reponses = await chargerDonnees();
    const actualisations = graphiques.map(graphique => graphique.initialiser(reponses));

    // Met à jour tous les graphiques selon le continent sélectionné
    const actualiserTout = () => actualisations.forEach(actualiser => actualiser(listeContinent.value));

    // Le filtre continent est commun : un changement redessine tout
    listeContinent.addEventListener("change", actualiserTout);
    actualiserTout();
    etat.hidden = true;
} catch (erreur) {
    // En cas de problème (fichiers introuvables, etc.), on prévient l'utilisateur
    console.error("Erreur au démarrage :", erreur);
    etat.textContent = "Impossible d'afficher les graphiques (voir la console).";
}