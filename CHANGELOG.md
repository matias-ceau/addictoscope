# Journal des versions

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ;
versions selon [SemVer](https://semver.org/lang/fr/).

## [0.1.0] - 2026-12-24

Première version publiée.

### L'application

- Pseudonymisation locale, dans le navigateur, de PDF, scans, documents Word et
  textes : détection par règles et par un modèle de noms local, relecture,
  masquage dans le PDF, vérification du fichier produit.
- Analyse des documents vérifiés : découpage en observations, frise
  chronologique dont chaque événement renvoie à sa source, regroupement des
  doublons, consensus de plusieurs modèles, corrections à la main.
- Ré-identification locale, journal des envois, export et réouverture d'une
  analyse.
- Démonstration et bibliothèque sur des dossiers entièrement fictifs.

### Ajouté pour cette version

- Évaluation reproductible de la pseudonymisation
  (`docs/evaluation-pseudonymisation.md`).
- Intégration continue : tests web et Python, vérification des types, ruff. Le
  site n'est déployé que s'ils passent.
- Résumé en anglais, captures d'écran, `CITATION.cff`.

### Corrigé

- « Masquer une zone » : le cadre peut commencer sur un surlignage. Rien ne se
  traçait dans ce cas.
- Test instable du document scanné : sa préparation dépassait les 10 s par
  défaut de Vitest sur une machine chargée.
- Deux tests de bout en bout dépendaient de la vitesse de la machine ou de la
  position du défilement.

[0.1.0]: https://github.com/matias-ceau/addictoscope/releases/tag/v0.1.0
