# Projet StackOverflow – Visualisation de données

🌐 **Accéder au site : [https://stackoverflow.alwaysdata.net/index.html](https://stackoverflow.alwaysdata.net/index.html)**

## Présentation

Ce projet a été réalisé dans le cadre de la ressource **R5.C04 – Visualisation de données**, en BUT 3 Informatique, parcours AGED, à l'IUT de Toulouse.

L'objectif est d'analyser et de visualiser les données issues de l'enquête Stack Overflow 2023 afin de mettre en évidence les relations entre les revenus des professionnels de l'informatique, leur expérience, leur niveau d'études et les technologies qu'ils utilisent.

## Fonctionnalités

Le site propose six visualisations interactives réparties en trois catégories :

### 1. Revenus et expérience professionnelle
- Salaire moyen en fonction du nombre d'années d'expérience.
- Salaire moyen en fonction du niveau d'études.

### 2. Revenus et compétences techniques
- Salaire moyen selon les plateformes cloud utilisées.
- Salaire moyen selon les frameworks de développement web utilisés.

### 3. Technologies les plus utilisées
- Top 5 à 8 des systèmes d'exploitation utilisés au travail selon le métier.
- Top 5 à 8 des outils de communication utilisés au travail selon le métier.

**Filtres disponibles :**
- Sélection du continent (Europe de l'Ouest, Amérique du Nord ou tous les continents).
- Sélection du pays pour les visualisations de revenus.
- Sélection du nombre d'années d'expérience pour les visualisations techniques.
- Sélection du métier et de la taille du classement pour les visualisations technologiques.

Les revenus sont convertis en euros afin de permettre leur comparaison, quelle que soit la devise d'origine.

## Technologies utilisées

- **HTML5 / CSS3** : structure et mise en forme du site.
- **JavaScript (ES Modules)** : traitement des données et gestion des interactions.
- **jQuery** : chargement des fichiers JSON.
- **Chart.js** : création des graphiques interactifs.

## Organisation du projet

```text
projet/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── commun.js
│   ├── revenuMoyenParAnneeExperience.js
│   ├── revenuMoyenParNiveauEtudes.js
│   ├── revenuMoyenParPlateformesCloud.js
│   ├── revenuMoyenParFrameworksDeveloppementWeb.js
│   ├── systemeExploitationParMetier.js
│   └── outilsDeCommunicationParMetier.js
└── data/
    ├── survey_results_WE.json
    └── survey_results_NA.json
```

## Installation et lancement

1. Télécharger ou cloner le dépôt du projet.
2. Placer les deux fichiers JSON dans le dossier `data/`.
3. Lancer le projet depuis un serveur web local (par exemple avec l'extension **Live Server** de Visual Studio Code).
4. Ouvrir la page `index.html` depuis le navigateur.

## Sources des données

Les données proviennent de l'enquête annuelle Stack Overflow Developer Survey 2023.

- [Stack Overflow Developer Survey 2023](https://survey.stackoverflow.co/2023/)

---

**Ressource :** R5.C04 – Visualisation de données  
**Formation :** BUT 3 Informatique – Parcours AGED  
**Établissement :** IUT de Toulouse
