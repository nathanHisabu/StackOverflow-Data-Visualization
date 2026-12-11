// Top des outils de communication utilisés au travail, selon le métier
import {
    filtrerParContinent, remplirListe, valeursUniques,
    afficherEffectif, dessinerGraphique
} from "./commun.js";

// true : uniquement les développeurs professionnels (MainBranch)
const SEULEMENT_PROFESSIONNELS = true;

// Une couleur par part du camembert (la palette se répète si besoin)
const COULEURS = [
    "#4C78A8", "#F58518", "#E45756", "#72B7B2", "#54A24B",
    "#EECA3B", "#B279A2", "#FF9DA6", "#9D755D", "#BAB0AC",
    "#1F77B4", "#2CA02C", "#D62728", "#9467BD", "#17BECF"
];

// "Slack;Zoom" -> ["Slack", "Zoom"]
// "NA" ou vide -> [] (aucun outil renseigné)
function separerOutils(texte) {
    if (!texte || texte === "NA") return [];

    return texte.split(";")
        .map(o => o.trim())
        .filter(o => o !== "" && o !== "NA");
}

// Nombre de répondants qui utilisent chaque outil
function compterOutils(elements) {
    const groupes = {};

    for (const element of elements) {
        for (const outil of element.outils) {
            groupes[outil] = (groupes[outil] || 0) + 1;
        }
    }

    return Object.entries(groupes).map(([cle, nombre]) => ({
        cle: cle,
        nombre: nombre
    }));
}

// Branche le graphique sur la page et renvoie sa fonction de mise à jour
export function initialiser(reponses) {
    const listeMetier = document.getElementById("comm-metier");
    const listeTop = document.getElementById("comm-top");
    const message = document.getElementById("comm-message");
    const canvas = document.getElementById("comm-graphique");

    // Ici on part des réponses brutes : preparerSalaires exigerait un salaire,
    // alors que ce graphique n'en a pas besoin.
    // On garde les réponses qui ont un métier et au moins un outil.
    const donnees = reponses
        .filter(r => !SEULEMENT_PROFESSIONNELS || r.MainBranch === "I am a developer by profession")
        .filter(r => r.DevType && r.DevType !== "NA")
        .map(r => ({
            continent: r.continent,
            metier: r.DevType,
            outils: separerOutils(r.OfficeStackSyncHaveWorkedWith)
        }))
        .filter(d => d.outils.length > 0);

    let continent = "ALL";

    // Calcule le top des outils pour la sélection courante et dessine le camembert
    function afficher() {
        const metier = listeMetier.value;
        const n = parseInt(listeTop.value);

        const selection = filtrerParContinent(donnees, continent)
            .filter(d => metier === "ALL" || d.metier === metier);

        afficherEffectif(message, selection.length);

        // Les n outils les plus utilisés (égalité : ordre alphabétique)
        const top = compterOutils(selection)
            .sort((a, b) => b.nombre - a.nombre || a.cle.localeCompare(b.cle))
            .slice(0, n);

        dessinerGraphique(canvas, {
            type: "pie",
            data: {
                labels: top.map(t => t.cle),
                datasets: [{
                    label: "Nombre de répondants utilisant l'outil",
                    data: top.map(t => t.nombre),
                    backgroundColor: top.map((t, i) => COULEURS[i % COULEURS.length]),
                    borderColor: "#ffffff",
                    borderWidth: 2
                }]
            },
            options: {
                // Pas d'axes ni de quadrillage sur un camembert
                scales: {
                    x: { display: false },
                    y: { display: false }
                }
            }
        });
    }

    // Les filtres propres au graphique redessinent sans recharger les données
    listeMetier.addEventListener("change", afficher);
    listeTop.addEventListener("change", afficher);

    // Appelée par main.js quand le continent change : met à jour la liste des métiers
    return function actualiser(nouveauContinent) {
        continent = nouveauContinent;
        const metiers = filtrerParContinent(donnees, continent).map(d => d.metier);
        remplirListe(listeMetier, valeursUniques(metiers), "Tous les métiers");
        afficher();
    };
}