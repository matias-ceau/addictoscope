# Évaluation de la pseudonymisation locale

Mesure du 25/12/2026, règles de la version 0.1.0. Tout est **fictif** : documents, noms et
numéros. Détail complet, régénérable :
[`data/processed/pseudonymisation/rapport.md`](../data/processed/pseudonymisation/rapport.md).

## En bref

- **Sur dix documents figés, écrits sans connaître les règles** : 212 mentions
  sur 273 masquées (**77,6 %**), et 16 masques à tort sur 198 (8,0 %). C'est le
  meilleur indice de ce que l'outil fait d'un document nouveau.
- **Sur les documents qui ont servi à corriger les règles** : 681 identifiants
  plantés sur 682 retirés (99,8 %). Ce chiffre dit que rien n'a régressé. Il
  ne dit pas ce que l'outil ferait sur un document nouveau.
- **Avec les règles d'avant l'arrivée des six dossiers longs**, donc non
  corrigées sur eux : 303 sur 311 (97,4 %) ; 73,7 % seulement pour les
  adresses.
- **Masques posés à tort** sur ces mêmes anciens documents : 78 sur 4 357 (1,7 %).
- La relecture humaine reste obligatoire.

## Jeu figé

[`data/anonymized/jeu-fige`](../data/anonymized/jeu-fige/README.md) : dix
documents, dont quatre scans, commités avant la première mesure et avant toute
lecture des règles. Ils visent les cas difficiles : adresses sans numéro ni
rue, employeurs, associations, prénoms rares, maladies et tests portant un nom.

| | Règles seules | Règles + modèle local |
|---|---|---|
| Mentions masquées | 168/273 (61,5 %) | **212/273 (77,6 %)** |
| Sans communes, employeurs, associations ni surnoms | 156/231 (67,5 %) | 196/231 (84,8 %) |
| Masques à tort | 5/161 (3,1 %) | 16/198 (8,0 %) |
| Passages cliniques touchés par un masque | 2/170 (1,1 %) | 10/170 (5,8 %) |

Avec le modèle local, par type : téléphones 20/20, e-mails 6/6, NIR 4/4, noms
75/79, prénoms 79/86, communes 12/18, numéros de dossier 7/11, dates de
naissance 5/10, **adresses 0/15, employeurs 0/12, associations 0/7**.

Ce qui échappe :

- **adresses** : aucune n'est entièrement couverte ; quelques-unes le sont en
  partie (« maison éclusière n° [ADRESSE] ») ;
- **dates de naissance** en toutes lettres (« 3 mai 2009 »), seules entre
  parenthèses, ou séparées de leur étiquette ;
- **employeurs, écoles et associations** : jamais cherchés ;
- **communes sans code postal** : l'application les propose à la relecture mais
  ne les masque pas d'office. Elles comptent ici comme des oublis ;
- **noms et prénoms sans indice** autour : « Loup », « Océan TREMBLAY »,
  « Dr LE DÛ » en signature, « DE LA » devant un nom masqué.

Masqué à tort : surtout des éponymes pris pour des personnes par le modèle
local (Gayet-Wernicke, Korsakoff, Mallory-Weiss, Grober et Buschke), et
« première boisson » parce que le médecin s'appelle Boisson.

**Défaut découvert : un scan de plusieurs pages peut sortir vide.** Quand deux
pages d'un même scan portent un masque, les images des deux pages disparaissent
du PDF produit (`redactPdf`, `web/src/core/pdf.ts`). Rien ne fuit, mais tout le
contenu clinique du formulaire 03 est perdu (11 passages sur 11). L'ancien jeu
n'avait qu'un scan, d'une seule page. Le défaut n'est pas corrigé ici, pour
mesurer la version 0.1.0 telle quelle.

La notation diffère sur deux points des anciens documents : chaque mention est
notée à sa place par alignement avec le texte annoté, même mal lue par l'OCR ;
et les masques à tort sont comptés sans jugement à la main. Comparer les
« occurrences » d'un jeu à l'autre, pas les « identifiants retirés ». **Ne pas
corriger les règles sur ces dix documents.**

## Méthode sur les anciens documents

32 documents (204 pages) : les 5 documents d'exemple et les 27 documents des
20 dossiers fictifs. `data/anonymized/ground_truth.json` liste les identifiants
plantés dans chacun : 694 valeurs, 682 une fois réunies celles qui ne diffèrent
que par la casse ou les accents (« Gérard », « GERARD »), soit 4 206
occurrences.

Le script suit le chemin de l'application, **sans la relecture humaine** :
lecture (couche texte, ou PaddleOCR pour le scan), détection, masquage dans le
PDF, puis relecture du PDF produit. Chaque document est traité seul, ce qui est
plus sévère que l'usage normal, où un nom trouvé dans un document est cherché
dans les autres.

- **Retiré** : l'identifiant n'est plus lisible nulle part dans le PDF masqué.
- **Occurrence masquée** : tous les mots de la mention sont sous un masque.
- **Type** : déduit de la forme de la valeur, la vérité ne le donne pas
  (`web/scripts/eval-lib.ts`).
- **Masque posé à tort** : jugé à la main sur la liste complète du rapport.

```bash
cd web && npm ci && npx vite-node scripts/eval-pseudonymisation.ts --history
```

Aucun envoi, aucune clé ; environ deux minutes sur 12 cœurs.

## Rappel par type, règles actuelles et modèle local

| Type | Identifiants retirés | Occurrences masquées |
|---|---|---|
| Nom de famille | 262/262 | 1836/1836 |
| Prénom | 254/254 | 1582/1582 |
| Date de naissance | 32/32 | 215/215 |
| IPP | 23/23 | 195/195 |
| NIR | 4/4 | 4/4 |
| N° de dossier ou de séjour | 25/25 | 197/197 |
| Téléphone | 35/35 | 37/37 |
| E-mail | 6/6 | 6/6 |
| Adresse | 40/40 | 132/132 |
| Autre (employeur) | 0/1 | 0/2 |
| **Total** | **681/682 (99,8 %)** | **4204/4206 (99,9 %)** |

Les règles seules donnent le même rappel : sur ces documents, le modèle local
de noms n'ajoute rien, puisque les règles y ont été corrigées.

**Oubli** : « Médivia », ancien employeur fictif d'un patient
(`dossiers-longs/cocaine-cadre`), deux mentions. Rien dans le texte n'indique
que c'est un nom à masquer. La vérification finale de l'application **ne le
signale pas** : elle ne cherche que ce qui a été détecté une fois.

## Rappel à la première rencontre

Chaque lot de documents, avec le détecteur du dépôt juste avant son arrivée :

| Lot | Règles seules | Règles + modèle local |
|---|---|---|
| Trois premiers dossiers courts | 104/104 | 104/104 |
| Onze dossiers courts suivants | 223/223 | 223/223 |
| Six dossiers longs | 300/311 (96,4 %) | 303/311 (97,4 %) |

Les huit oublis du dernier lot, avec le modèle local : cinq adresses données
par un nom de résidence (« résidence Les Tilleuls »), deux prénoms de proches
sans indice autour (« Jean-Claude », « Lyam ») et l'employeur. Les règles ont
ensuite été corrigées pour les adresses et les prénoms.

## Masques posés à tort

1 322 masques sur 4 357 couvrent du texte absent de la vérité. La plupart sont
justifiés : la vérité ne liste ni les villes, ni les établissements et leurs
coordonnées, ni tous les prénoms. Restent **78 erreurs** (68 avec les règles
seules) :

| Texte masqué | Masques | Cause |
|---|---|---|
| « Noël », « Noel » | 24 | la fête, prise pour un prénom |
| « PPC » (appareil respiratoire) | 18 | pris pour un nom de soignant, puis recherché partout |
| « Les Iris » (pavillon) | 9 | pris pour un prénom |
| « Pte » (patiente) | 7 | pris pour un nom par le modèle local |
| « urgences » | 7 | « Dr urgences » pris pour un nom |
| fragments de phrase pris pour une adresse | 4 | « 2019, rue de 2019 à 2021 » |
| « arrêt de la cocaïne le 28/01/2021 » | 3 | lu « né le » : la **date clinique** est remplacée par l'année |
| « CMP et CSAPA », « CMP Dr » | 3 | pris pour un nom d'établissement |
| « Finnegan », « Prochaska », « Prénom » | 3 | score, modèle théorique, étiquette de formulaire |

Une partie abîme le contenu clinique (« PPC », la date d'arrêt). Ces erreurs
sont publiées telles quelles : le détecteur n'a pas été retouché pour cette
mesure.

## Limites

- **Données synthétiques, petit échantillon.** Vingt dossiers inventés, quelques
  mises en page, un seul document scanné, quatre NIR, six e-mails. Le jeu figé
  ajoute dix documents et quatre scans, fabriqués eux aussi, et volontairement
  difficiles : ce n'est pas un échantillon de la pratique. Un 4/4 ne
  permet pas de conclure sur le NIR en général.
- **Les règles ont été écrites et corrigées sur ces documents**, et les tests
  exigent ce résultat (`web/tests/pipeline.test.ts`). Même la mesure « à la
  première rencontre » est optimiste : documents et règles viennent du même
  projet, et les documents sont pris dans leur version actuelle.
- **La vérité est incomplète** : quelques prénoms présents dans les documents
  n'y figurent pas. Un identifiant ni planté ni détecté n'est compté nulle part.
- **Seuls les identifiants directs sont mesurés.** Dates de soins, événements
  rares, métier ou entourage peuvent suffire à reconnaître quelqu'un.
- **Mesure sous Node**, pas dans le navigateur : même code et même modèle, mais
  un autre moteur d'exécution pour le modèle local.
- Le « manuscrit » du formulaire 03 est une police régulière. Vraie écriture et images collées dans une page de texte : non évalués.

Ces chiffres **ne démontrent pas une conformité au RGPD** et ne remplacent ni
la relecture humaine, ni l'avis du DPO
([note RGPD](rgpd-pseudonymisation.md)).
