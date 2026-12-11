// Salaire moyen selon les frameworks de développement web
import {
    preparerSalaires, moyenneParGroupe, filtrerParContinent, remplirListe,
    valeursUniques, afficherEffectif, dessinerGraphique, titreAxe
} from "./commun.js";

// En dessous de ce nombre de réponses, la moyenne n'est pas représentative
const MIN_REPONDANTS = 10;

// "Angular;Express;Node.js" -> ["Angular", "Express", "Node.js"]
// "NA" ou vide -> [] (aucun framework renseigné)
function separerFrameworks(texte) {
    if (!texte || texte === "NA") return [];

    return texte.split(";")
        .map(f => f.trim())
        .filter(f => f !== "" && f !== "NA");
}

// Texte affiché dans la liste d'expérience (0 -> "Moins de 1 an", etc.)
function libelleExperience(annees) {
    if (annees === 0) return "Moins de 1 an";
    if (annees === 1) return "1 an";
    return annees + " ans";
}

// Branche le graphique sur la page et renvoie sa fonction de mise à jour
export function initialiser(reponses) {
    const listePays = document.getElementById("frameworks-pays");
    const listeExperience = document.getElementById("frameworks-experience");
    const message = document.getElementById("frameworks-message");
    const canvas = document.getElementById("frameworks-graphique");

    // On sépare les frameworks et on ne garde que les réponses qui en ont au moins un
    const donnees = preparerSalaires(reponses)
        .map(d => ({ ...d, frameworks: separerFrameworks(d.frameworks) }))
        .filter(d => d.frameworks.length > 0);

    let continent = "ALL";

    // Réponses du continent et du pays choisis (l'expérience est optionnelle)
    function filtrerParPays(pays) {
        return filtrerParContinent(donnees, continent)
            .filter(d => pays === "ALL" || d.country === pays);
    }

    // Calcule le salaire moyen par framework et dessine le diagramme en barres
    function afficher() {
        const pays = listePays.value;
        const experience = listeExperience.value;
        const selection = filtrerParPays(pays)
            .filter(d => experience === "ALL" || d.anneesExperience === Number(experience));

        afficherEffectif(message, selection.length);

        // Du framework le mieux payé au moins bien payé
        const moyennes = moyenneParGroupe(selection, d => d.frameworks)
            .filter(m => m.nombre >= MIN_REPONDANTS)
            .sort((a, b) => b.moyenne - a.moyenne);

        dessinerGraphique(canvas, {
            type: "bar",
            data: {
                labels: moyennes.map(m => m.cle),
                datasets: [{
                    label: "Salaire moyen (€)",
                    data: moyennes.map(m => Math.round(m.moyenne)),
                    backgroundColor: "#4C78A8"
                }]
            },
            options: {
                indexAxis: "y",
                scales: {
                    x: { beginAtZero: true, ...titreAxe("Salaire moyen (€)") },
                    y: titreAxe("Framework web")
                }
            }
        });
    }

    // Les années proposées dépendent du continent et du pays choisis
    function remplirExperience() {
        const annees = filtrerParPays(listePays.value).map(d => d.anneesExperience);
        // Tri numérique (sinon 10 passerait avant 2)
        const triees = valeursUniques(annees).sort((a, b) => a - b);
        remplirListe(listeExperience, triees, "Toutes", libelleExperience);
    }

    // Changer de pays met à jour les années proposées, puis redessine
    listePays.addEventListener("change", () => {
        remplirExperience();
        afficher();
    });

    listeExperience.addEventListener("change", afficher);

    // Appelée par main.js quand le continent change : met à jour les pays et les années
    return function actualiser(nouveauContinent) {
        continent = nouveauContinent;
        const pays = filtrerParContinent(donnees, continent).map(d => d.country);
        remplirListe(listePays, valeursUniques(pays), "Tous les pays");
        remplirExperience();
        afficher();
    };
}