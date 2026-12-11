// Salaire moyen selon les années d'expérience
import {
    preparerSalaires, moyenneParGroupe, filtrerParContinent, remplirListe,
    valeursUniques, afficherEffectif, dessinerGraphique, titreAxe
} from "./commun.js";

// Branche le graphique sur la page et renvoie sa fonction de mise à jour
export function initialiser(reponses) {
    const listePays = document.getElementById("exp-pays");
    const message = document.getElementById("exp-message");
    const canvas = document.getElementById("exp-graphique");

    // Réponses avec un salaire exploitable, déjà converti en euros
    const donnees = preparerSalaires(reponses);

    let continent = "ALL";

    // Calcule le salaire moyen par année d'expérience et dessine la courbe
    function afficher() {
        const pays = listePays.value;
        const selection = filtrerParContinent(donnees, continent)
            .filter(d => pays === "ALL" || d.country === pays);

        afficherEffectif(message, selection.length);

        // Une moyenne par nombre d'années, triées dans l'ordre croissant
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

    // Le filtre pays redessine sans recharger les données
    listePays.addEventListener("change", afficher);

    // Appelée par main.js quand le continent change : met à jour la liste des pays
    return function actualiser(nouveauContinent) {
        continent = nouveauContinent;
        const pays = filtrerParContinent(donnees, continent).map(d => d.country);
        remplirListe(listePays, valeursUniques(pays), "Tous les pays");
        afficher();
    };
}