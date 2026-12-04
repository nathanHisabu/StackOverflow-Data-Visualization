// Salaire moyen selon les années d'expérience
import {
    preparerSalaires, moyenneParGroupe, filtrerParContinent, remplirListe,
    valeursUniques, afficherEffectif, dessinerGraphique, titreAxe
} from "./commun.js";

export function initialiser(reponses) {
    const listePays = document.getElementById("exp-pays");
    const message = document.getElementById("exp-message");
    const canvas = document.getElementById("exp-graphique");

    const donnees = preparerSalaires(reponses);

    let continent = "ALL";

    function afficher() {
        const pays = listePays.value;
        const selection = filtrerParContinent(donnees, continent)
            .filter(d => pays === "ALL" || d.country === pays);

        afficherEffectif(message, selection.length);

        const moyennes = moyenneParGroupe(selection, d => [d.anneesExperience])
            .sort((a, b) => Number(a.cle) - Number(b.cle));

        dessinerGraphique(canvas, {
            type: "line",
            data: {
                labels: moyennes.map(m => m.cle),
                datasets: [{
                    label: "Salaire moyen (€)",
                    data: moyennes.map(m => m.moyenne),
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                scales: { x: titreAxe("Années d'expérience"), y: titreAxe("Salaire moyen (€)") }
            }
        });
    }

    listePays.addEventListener("change", afficher);

    return function actualiser(nouveauContinent) {
        continent = nouveauContinent;
        const pays = filtrerParContinent(donnees, continent).map(d => d.country);
        remplirListe(listePays, valeursUniques(pays), "Tous les pays");
        afficher();
    };
}
