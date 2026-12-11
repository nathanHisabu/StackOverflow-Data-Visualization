// Salaire moyen selon les plateformes cloud utilisées
import {
    preparerSalaires, moyenneParGroupe, filtrerParContinent, remplirListe,
    valeursUniques, afficherEffectif, dessinerGraphique, titreAxe
} from "./commun.js";

// En dessous de ce nombre de réponses, la moyenne d'une plateforme n'est pas représentative
const MIN_REPONDANTS = 5;

// Nombre maximum de plateformes affichées, pour garder un graphique lisible
const MAX_PLATEFORMES = 20;

// Texte affiché dans la liste d'expérience (0 -> "Moins de 1 an", 50 -> "50 ans et plus")
function formaterAnnees(annee) {
    if (annee === 0) return "Moins de 1 an";
    if (annee === 50) return "50 ans et plus";
    return annee + (annee === 1 ? " an" : " ans");
}

// Branche le graphique sur la page et renvoie sa fonction de mise à jour
export function initialiser(reponses) {
    const listePays = document.getElementById("cloud-pays");
    const listeExperience = document.getElementById("cloud-experience");
    const message = document.getElementById("cloud-message");
    const canvas = document.getElementById("cloud-graphique");

    // Réponses avec un salaire exploitable et au moins une plateforme renseignée
    const donnees = preparerSalaires(reponses).filter(d => d.plateformes != "NA");

    // La liste d'expérience est remplie une seule fois avec toutes les valeurs présentes
    const annees = [...new Set(donnees.map(d => d.anneesExperience))].sort((a, b) => a - b);
    remplirListe(listeExperience, annees, "Toutes les années d'expérience", formaterAnnees);

    let continent = "ALL";

    // Calcule le salaire moyen par plateforme et dessine le diagramme en barres
    function afficher() {
        const pays = listePays.value;
        const experience = listeExperience.value;

        const selection = filtrerParContinent(donnees, continent).filter(d =>
            (pays === "ALL" || d.country === pays) &&
            (experience === "ALL" || d.anneesExperience === Number(experience))
        );

        afficherEffectif(message, selection.length);

        // Le salaire d'une personne compte dans la moyenne de chacune de ses plateformes.
        // On écarte les plateformes trop peu représentées, puis on garde les mieux payées.
        const moyennes = moyenneParGroupe(selection, d => d.plateformes.split(";"))
            .filter(m => m.nombre >= MIN_REPONDANTS)
            .sort((a, b) => b.moyenne - a.moyenne)
            .slice(0, MAX_PLATEFORMES);

        dessinerGraphique(canvas, {
            type: "bar",
            data: {
                labels: moyennes.map(m => m.cle),
                datasets: [{ label: "Salaire moyen (€)", data: moyennes.map(m => m.moyenne), borderWidth: 1 }]
            },
            options: {
                indexAxis: "y",
                plugins: {
                    // L'infobulle indique le salaire arrondi et le nombre de répondants
                    tooltip: {
                        callbacks: {
                            label: c => "Salaire moyen : " + Math.round(c.parsed.x).toLocaleString("fr-FR") + " €",
                            afterLabel: c => "Nombre de répondants : " + moyennes[c.dataIndex].nombre
                        }
                    }
                },
                scales: { x: titreAxe("Salaire moyen (€)"), y: titreAxe("Plateforme cloud") }
            }
        });
    }

    // Les filtres pays et expérience redessinent sans recharger les données
    listePays.addEventListener("change", afficher);
    listeExperience.addEventListener("change", afficher);

    // Appelée par main.js quand le continent change : met à jour la liste des pays
    return function actualiser(nouveauContinent) {
        continent = nouveauContinent;
        const pays = filtrerParContinent(donnees, continent).map(d => d.country);
        remplirListe(listePays, valeursUniques(pays), "Tous les pays");
        afficher();
    };
}