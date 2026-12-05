// Top des outils de communication utilisés au travail, selon le métier
import {
    filtrerParContinent, remplirListe, valeursUniques,
    afficherEffectif, dessinerGraphique, titreAxe
} from "./commun.js";

// true : uniquement les développeurs professionnels (MainBranch)
const SEULEMENT_PROFESSIONNELS = true;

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
            type: "bar",
            data: {
                labels: top.map(t => t.cle),
                datasets: [{
                    label: "Nombre de répondants utilisant l'outil",
                    data: top.map(t => t.nombre),
                    backgroundColor: "#4C78A8"
                }]
            },
            options: {
                indexAxis: "y",
                scales: {
                    x: { beginAtZero: true, ticks: { precision: 0 }, ...titreAxe("Nombre de répondants") },
                    y: titreAxe("Outil de communication")
                }
            }
        });
    }

    listeMetier.addEventListener("change", afficher);
    listeTop.addEventListener("change", afficher);

    return function actualiser(nouveauContinent) {
        continent = nouveauContinent;
        const metiers = filtrerParContinent(donnees, continent).map(d => d.metier);
        remplirListe(listeMetier, valeursUniques(metiers), "Tous les métiers");
        afficher();
    };
}