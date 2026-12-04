// Salaire moyen selon les plateformes cloud utilisées
import {
    preparerSalaires, moyenneParGroupe, filtrerParContinent, remplirListe,
    valeursUniques, afficherEffectif, dessinerGraphique, titreAxe
} from "./commun.js";

function formaterAnnees(annee) {
    if (annee === 0) return "Moins de 1 an";
    if (annee === 50) return "50 ans et plus";
    return annee + (annee === 1 ? " an" : " ans");
}

export function initialiser(reponses) {
    const listePays = document.getElementById("cloud-pays");
    const listeExperience = document.getElementById("cloud-experience");
    const message = document.getElementById("cloud-message");
    const canvas = document.getElementById("cloud-graphique");

    const donnees = preparerSalaires(reponses).filter(d => d.plateformes != "NA");

    const annees = [...new Set(donnees.map(d => d.anneesExperience))].sort((a, b) => a - b);
    remplirListe(listeExperience, annees, "Toutes les années d'expérience", formaterAnnees);

    let continent = "ALL";

    function afficher() {
        const pays = listePays.value;
        const experience = listeExperience.value;

        const selection = filtrerParContinent(donnees, continent).filter(d =>
            (pays === "ALL" || d.country === pays) &&
            (experience === "ALL" || d.anneesExperience === Number(experience))
        );

        afficherEffectif(message, selection.length);

        // Le salaire d'une personne compte dans la moyenne de chacune de ses plateformes
        const moyennes = moyenneParGroupe(selection, d => d.plateformes.split(";"))
            .sort((a, b) => b.moyenne - a.moyenne);

        dessinerGraphique(canvas, {
            type: "bar",
            data: {
                labels: moyennes.map(m => m.cle),
                datasets: [{ label: "Salaire moyen (€)", data: moyennes.map(m => m.moyenne), borderWidth: 1 }]
            },
            options: {
                indexAxis: "y",
                plugins: {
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

    listePays.addEventListener("change", afficher);
    listeExperience.addEventListener("change", afficher);

    return function actualiser(nouveauContinent) {
        continent = nouveauContinent;
        const pays = filtrerParContinent(donnees, continent).map(d => d.country);
        remplirListe(listePays, valeursUniques(pays), "Tous les pays");
        afficher();
    };
}
