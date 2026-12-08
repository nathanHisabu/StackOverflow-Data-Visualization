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

const listeContinent = document.getElementById("continent");
const etat = document.getElementById("etat");
const texteEtat = document.getElementById("etat-texte");
const contenu = document.getElementById("contenu");

// Pendant le chargement, le filtre continent ne sert à rien
listeContinent.disabled = true;

try {
    const reponses = await chargerDonnees();
    const actualisations = graphiques.map(graphique => graphique.initialiser(reponses));
    const actualiserTout = () => actualisations.forEach(actualiser => actualiser(listeContinent.value));

    listeContinent.addEventListener("change", actualiserTout);

    // On affiche le contenu AVANT de dessiner : Chart.js (responsive) a besoin
    // que les canvas soient visibles pour calculer leur taille.
    contenu.hidden = false;
    actualiserTout();

    listeContinent.disabled = false;
    etat.hidden = true; // le loader disparaît
} catch (erreur) {
    console.error("Erreur au démarrage :", erreur);
    etat.classList.add("erreur"); // le spinner disparaît, le message reste en rouge
    texteEtat.textContent = "Impossible d'afficher les graphiques (voir la console).";
    // Le contenu reste caché : pas de graphiques vides en cas d'erreur
}