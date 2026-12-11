// Fonctions partagées par plusieurs graphiques

// Les fichiers JSON sont chargés une seule fois pour toute la page
export async function chargerDonnees() {
    const [we, na] = await Promise.all([
        $.getJSON("data/survey_results_WE.json"),
        $.getJSON("data/survey_results_NA.json")
    ]);

    // On ajoute le continent à chaque réponse
    return [
        ...we.map(reponse => ({ ...reponse, continent: "WE" })),
        ...na.map(reponse => ({ ...reponse, continent: "NA" }))
    ];
}

// Taux de conversion vers l'euro
const tauxDeChange = {
    "USD\tUnited States dollar": 0.909900,
    "CAD\tCanadian dollar": 0.635403,
    "UZS\tUzbekistani som": 0.0000763013,
    "UGX\tUgandan shilling": 0.000216153,
    "AED United Arab Emirates dirham": 0.247672,
    "SAR\tSaudi Arabian riyal": 0.243149,
    "GHS\tGhanaian cedi": 0.0775719,
    "EUR European Euro": 1.000000,
    "MYR\tMalaysian ringgit": 0.222242,
    "BGN\tBulgarian lev": 0.511333,
    "ILS\tIsraeli new shekel": 0.273285,
    "AMD\tArmenian dram": 0.00253046,
    "CRC\tCosta Rican colon": 0.00204088,
    "BAM\tBosnia and Herzegovina convertible mark": 0.511756,
    "GBP\tPound sterling": 1.193920,
    "HKD\tHong Kong dollar": 0.116061,
    "INR\tIndian rupee": 0.009790,
    "TWD\tNew Taiwan dollar": 0.027682,
    "AUD\tAustralian dollar": 0.604965,
    "CNY\tChinese Yuan Renminbi": 0.136267,
    "JPY\tJapanese yen": 0.00572012,
    "BOB\tBolivian boliviano": 0.0782393,
    "CHF\tSwiss franc": 1.085840,
    "PLN\tPolish zloty": 0.224370,
    "CUP\tCuban peso": 0.0380229,
    "XPF\tCFP franc": 0.0083926,
    "IRR\tIranian rial": 0.00000047,
    "FJD\tFijian dollar": 0.396253,
    "GIP\tGibraltar pound": 1.193920,
    "UAH\tUkrainian hryvnia": 0.0203392,
    "ZAR\tSouth African rand": 0.0521545,
    "ALL\tAlbanian lek": 0.0111589,
    "CDF\tCongolese franc": 0.000393685,
    "ANG Netherlands Antillean guilder": 0.473687,
    "FKP\tFalkland Islands pound": 1.193920,
    "CLP\tChilean peso": 0.00089055,
    "ZMW Zambian kwacha": 0.0443588,
    "BRL\tBrazilian real": 0.152600,
    "DJF\tDjiboutian franc": 0.00512725,
    "HUF\tHungarian forint": 0.00268963,
    "AFN\tAfghan afghani": 0.0141155,
    "THB\tThai baht": 0.0267409,
    "AZN Azerbaijan manat": 0.535733,
    "YER Yemeni rial": 0.00385427,
    "AWG Aruban florin": 0.505153,
    "QAR\tQatari riyal": 0.249995,
    "LAK\tLao kip": 0.0000405219,
    "PEN\tPeruvian sol": 0.266104,
    "BIF\tBurundi franc": 0.000302975,
    "SLL\tSierra Leonean leone": 0.00004342,
    "NOK\tNorwegian krone": 0.0932811,
    "IDR\tIndonesian rupiah": 0.000050001,
    "ARS\tArgentine peso": 0.000576324,
    "COP Colombian peso": 0.000266104,
};

// Convertit un montant dans sa devise d'origine en euros
export function convertirDevise(devise, compensation) {
    return compensation * tauxDeChange[devise];
}

// Transforme l'expérience (texte dans le jeu de données) en nombre d'années
export function convertirExperience(experience) {
    if (experience === "Less than 1 year") return 0;
    if (experience === "More than 50 years") return 50;
    return Number(experience);
}

// Garde les réponses dont le salaire est exploitable (utilisé par les graphiques de salaire)
export function preparerSalaires(reponses) {
    const resultats = [];

    for (const reponse of reponses) {
        if (
            reponse.Country == "NA" ||
            reponse.Currency == "NA" ||
            reponse.CompTotal == "NA" ||
            reponse.YearsCodePro == "NA"
        ) {
            continue;
        }

        const compensation = convertirDevise(reponse.Currency, reponse.CompTotal);

        // On ignore les devises inconnues (NaN) et les valeurs aberrantes
        if (!isNaN(compensation) && compensation >= 1000 && compensation <= 500000) {
            resultats.push({
                continent: reponse.continent,
                country: reponse.Country,
                compensation: compensation,
                anneesExperience: convertirExperience(reponse.YearsCodePro),
                plateformes: reponse.PlatformHaveWorkedWith,
                niveauEtudes: reponse.EdLevel,
                frameworks: reponse.WebframeHaveWorkedWith 
            });
        }
    }

    return resultats;
}

// Moyenne des salaires par groupe.
// obtenirCles renvoie la liste des groupes auxquels un élément appartient.
export function moyenneParGroupe(elements, obtenirCles) {
    const groupes = {};

    for (const element of elements) {
        for (const cle of obtenirCles(element)) {
            if (!groupes[cle]) {
                groupes[cle] = { total: 0, nombre: 0 };
            }
            groupes[cle].total += element.compensation;
            groupes[cle].nombre++;
        }
    }

    return Object.entries(groupes).map(([cle, groupe]) => ({
        cle: cle,
        moyenne: groupe.total / groupe.nombre,
        nombre: groupe.nombre
    }));
}

// Filtre selon le continent choisi ("ALL" garde tout)
export function filtrerParContinent(elements, continent) {
    return elements.filter(element => continent === "ALL" || element.continent === continent);
}

// Remplit une liste déroulante en gardant le choix actuel s'il existe encore
export function remplirListe(select, valeurs, texteTous, formater = valeur => valeur) {
    const choixActuel = select.value;

    select.innerHTML = "";
    select.add(new Option(texteTous, "ALL"));

    for (const valeur of valeurs) {
        select.add(new Option(formater(valeur), valeur));
    }

    const existe = valeurs.some(valeur => String(valeur) === choixActuel);
    select.value = existe ? choixActuel : "ALL";
}

// Liste triée des valeurs sans doublon (pour alimenter les listes déroulantes)
export function valeursUniques(valeurs) {
    return [...new Set(valeurs)].sort();
}

// Affiche le nombre de réponses prises en compte dans le graphique
export function afficherEffectif(element, nombre) {
    element.textContent = nombre + " répondant(s) pour cette sélection";
}

// Détruit l'ancien graphique du canvas avant d'en créer un nouveau
export function dessinerGraphique(canvas, configuration) {
    Chart.getChart(canvas)?.destroy();
    configuration.options = { responsive: true, maintainAspectRatio: false, ...configuration.options };
    return new Chart(canvas, configuration);
}

// Options d'un axe avec son titre
export function titreAxe(texte) {
    return { title: { display: true, text: texte } };
}