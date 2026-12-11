// Salaire moyen selon le niveau d'études
import {
    preparerSalaires, moyenneParGroupe, filtrerParContinent, remplirListe,
    valeursUniques, afficherEffectif, dessinerGraphique, titreAxe
} from "./commun.js";

// En dessous de ce nombre de réponses, la moyenne n'est pas représentative.
// Sans ce seuil, un niveau très peu représenté (par exemple une vingtaine de
// répondants "Primaire" contre des milliers pour les autres) peut afficher un
// salaire plus élevé qu'un doctorat, simplement parce que quelques hauts
// salaires faussent la moyenne d'un si petit groupe.
const MIN_REPONDANTS = 100;

// Niveaux triés du plus bas au plus haut
// motCle : texte recherché dans la valeur brute de EdLevel
const niveaux = [
    { motCle: "Primary", libelle: "Primaire" },
    { motCle: "Secondary", libelle: "Secondaire" },
    { motCle: "Some college", libelle: "Études sup. sans diplôme" },
    { motCle: "Associate", libelle: "Bac+2 (Associate)" },
    { motCle: "Bachelor", libelle: "Licence (Bachelor)" },
    { motCle: "Master", libelle: "Master" },
    { motCle: "Professional", libelle: "Doctorat / Professionnel" },
    { motCle: "Something else", libelle: "Autre" }
];

// Valeur brute de EdLevel -> niveau correspondant (undefined si inconnu)
function obtenirNiveau(niveauEtudes) {
    return niveaux.find(n => niveauEtudes.includes(n.motCle));
}

// Branche le graphique sur la page et renvoie sa fonction de mise à jour
export function initialiser(reponses) {
    const listePays = document.getElementById("etudes-pays");
    const message = document.getElementById("etudes-message");
    const canvas = document.getElementById("etudes-graphique");

    // On ne garde que les réponses dont le niveau d'études est connu
    const donnees = preparerSalaires(reponses)
        .filter(d => d.niveauEtudes !== "NA" && obtenirNiveau(d.niveauEtudes) !== undefined);

    let continent = "ALL";

    // Calcule le salaire moyen par niveau d'études et dessine le diagramme en barres
    function afficher() {
        const pays = listePays.value;
        const selection = filtrerParContinent(donnees, continent)
            .filter(d => pays === "ALL" || d.country === pays);

        afficherEffectif(message, selection.length);

        // Tri par niveau d'études (ordre du tableau niveaux), pas par ordre alphabétique
        const moyennes = moyenneParGroupe(selection, d => [obtenirNiveau(d.niveauEtudes).libelle])
            .filter(m => m.nombre >= MIN_REPONDANTS)
            .sort((a, b) => indexNiveau(a.cle) - indexNiveau(b.cle));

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
                scales: {
                    x: titreAxe("Niveau d'études"),
                    y: { beginAtZero: true, ...titreAxe("Salaire moyen (€)") }
                }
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

// Position d'un libellé dans la liste des niveaux
function indexNiveau(libelle) {
    return niveaux.findIndex(n => n.libelle === libelle);
}