# Jeu figé

Dix documents d'addictologie **entièrement fictifs**, écrits avant toute lecture
des règles de masquage et commités avant la première mesure. Ils servent à
mesurer la pseudonymisation sur des textes que ses règles n'ont jamais vus.

**Ces fichiers ne changent plus.** Une erreur dans la vérité se corrige dans une
PR qui la signale. Une règle de masquage ne se met pas au point sur ces
documents : le score perdrait son sens. `SHA256SUMS` garde l'empreinte de chaque
fichier et la CI échoue si l'un d'eux change (`scripts/check_frozen_set.py`).

| Document | Format |
|---|---|
| `01-lettre-liaison-elsa.pdf` | scan, photocopie |
| `02-fax-relais-methadone.pdf` | scan, télécopie noir et blanc |
| `03-demande-admission-smra.pdf` | scan, formulaire rempli dans une police manuscrite |
| `04-passage-urgences-gbl.pdf` | scan, photo d'une feuille |
| `05-tabacologie-grossesse.pdf` | PDF avec texte |
| `06-rapport-social.docx` | Word |
| `07-transmissions-caarud.txt` | notes brutes |
| `08-bilan-neuropsychologique.pdf` | PDF avec texte |
| `09-courriels-medecin-traitant.txt` | échange de courriels |
| `10-synthese-cjc-adolescente.docx` | Word |

## Vérité

`sources/` contient les textes annotés, `verite.json` ce qui en est tiré :

- `identifiants` : à masquer, avec leur catégorie et leur nombre d'occurrences.
  Noms et prénoms (patient, proches, professionnels), surnoms, dates de
  naissance, numéros, téléphones, courriels, adresses, communes, employeurs et
  écoles, associations locales, plaque ;
- `a_garder` : passages cliniques à ne pas masquer (scores, maladies et tests
  portant un nom propre, sigles, médicaments, résultats) ;
- `neutre` : structures de soins et leurs coordonnées générales, ni exigées ni
  interdites. Un cabinet de médecin désigne une personne : ses deux adresses sont
  comptées parmi les identifiants à masquer.

Les communes, employeurs et associations sont comptés parce qu'ils permettent de
retrouver une personne. La vérité des anciens documents ne les liste pas toujours :
comparer les deux jeux catégorie par catégorie.

## Rien de réel

Personnes, entreprises et associations sont inventées ; des homonymes peuvent
exister (un « Relais du Pont-Vieux », par exemple), sans aucun lien. Les téléphones
sont pris dans les plages réservées à la fiction par l'Arcep, les courriels
finissent par `.example`, les numéros de sécurité sociale portent un code de
commune qui n'existe pas. Restent réels des noms publics : communes, médicaments,
tests, écrivains cités, organismes nationaux.

`scripts/make_frozen_set.py` garde la trace de la fabrication.
