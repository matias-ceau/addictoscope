# addictoscope

[![Pages](https://github.com/matias-ceau/addictoscope/actions/workflows/pages.yml/badge.svg)](https://github.com/matias-ceau/addictoscope/actions/workflows/pages.yml)

> **In English.** addictoscope turns long French clinical notes from addiction
> medicine into a chronological timeline of care, where every event links back
> to its source note. Documents are pseudonymised **in the browser**; only
> pseudonymised, human-reviewed and verified pages can be sent to an online
> model, and only with your own API key. This is a **research prototype
> (v0.1.0)**, evaluated in this repository on **fictional** records. It is not
> a medical device, and pseudonymised notes remain personal health data: no
> claim of GDPR compliance is made. The interface and the documentation are in
> French. [Live demo](https://matias-ceau.github.io/addictoscope/) (fictional
> records, no key needed).

Pipeline open-source transformant du texte libre issu de notes médicales
(addictologie) en infographies structurées et synthèses de données. Le
projet démarre uniquement avec la brique **frise chronologique** :
extraction d'événements datés depuis des notes cliniques et mise en forme
visuelle, permettant de prendre du recul sur une trajectoire de soin plutôt
que de rester noyé dans les fluctuations événementielles du quotidien.

**Essayer sans rien installer :** <https://matias-ceau.github.io/addictoscope/>
(démonstration sur des dossiers fictifs ; tout s'exécute dans le navigateur,
rien n'est envoyé sans une clé saisie par l'utilisateur).

![Relecture des éléments identifiants détectés dans un dossier fictif](docs/images/relecture.png)

![Frise chronologique du même dossier fictif](docs/images/frise.png)

*Démonstration, dossier fictif « Crack, rue et psychotraumatisme » : relecture
des éléments détectés, puis frise. Les noms sont inventés.*

## Statut et limites

Version **0.1.0**, prototype de recherche ([journal des versions](CHANGELOG.md)).

- **Pas un dispositif médical**, et pas de conformité RGPD revendiquée. Un
  usage sur de vrais dossiers demande un cadre légal et l'avis du DPO
  ([note RGPD](docs/rgpd-pseudonymisation.md)).
- **La relecture humaine est obligatoire** : un nom qu'aucun détecteur n'a
  repéré reste lisible, et la vérification finale ne le signale pas.
- **Pseudonymisation** : sur dix documents fictifs difficiles, écrits sans
  connaître les règles, **212 mentions identifiantes sur 273 masquées
  (77,6 %)** ; aucune des 15 adresses ne l'est entièrement, aucun employeur
  non plus. Un scan de plusieurs pages peut aussi sortir vide. Ailleurs, 681
  identifiants fictifs sur 682 retirés, mais sur les documents qui ont servi à corriger les règles. Avec les règles d'avant
  l'arrivée des six dossiers longs : 303 sur 311 (97,4 %), et 14 adresses sur
  19. 78 masques sur 4 357 posés à tort (1,7 %). Données synthétiques, petit
  échantillon : [méthode, oublis et limites](docs/evaluation-pseudonymisation.md).
- **Frise** : 88 % des événements attendus retrouvés sur les dossiers fictifs ;
  sur les dossiers longs, au moins 55 % des événements produits sont attendus.
  Chaque événement est à vérifier dans sa source.
- **Scans** : lus et masqués, mais presque pas évalués. **Écriture
  manuscrite** : non prise en charge.

## Principes

- **UI** : en français.
- **Code** (identifiants, commentaires, commits) : en anglais.
- **Application web** (`web/`) : TypeScript + React, servie comme un site
  statique. Elle tourne sur des postes modestes, sans installation. Le
  Python reste la couche de modélisation, de référence et d'évaluation.
- **Confidentialité** : conformité RGPD visée, non démontrée. La pseudonymisation des PDF
  se fait **dans le navigateur**, avant tout passage dans un pipeline IA. Les
  exemples (`data/anonymized/`) sont traités comme si les noms étaient réels.
  Voir [`docs/rgpd-pseudonymisation.md`](docs/rgpd-pseudonymisation.md).
- **Modèles** : API distantes via OpenRouter avec zéro conservation (ZDR),
  ou un point d'accès certifié HDS. Ils ne reçoivent que des documents
  pseudonymisés **et vérifiés**, ce que le code impose
  (`web/src/cloud/guard.ts`).

## Structure

```
web/                 application web (pseudonymisation locale, puis espace d'analyse)
src/addictoscope/   package Python (modèle de frise, extraction de référence, ...)
tests/               tests pytest
scripts/             génération des documents d'exemple fictifs
data/anonymized/     documents d'exemple **synthétiques** : PDF, Word, texte (+ ground_truth.json : identifiants fictifs plantés, voir data/anonymized/README.md)
data/anonymized/dossiers/  dossiers cliniques fictifs complets, avec frise et contradictions attendues
data/processed/      sorties structurées d'exemple
docs/                cahier des charges, templates, références, note RGPD, évaluation de la pseudonymisation
```

Ce dépôt est public et ne contient aucune donnée patient réelle — les
données brutes et le mémoire associé vivent dans un dépôt privé séparé.

## Application web

```bash
cd web
npm install          # copie le moteur OCR de secours et le runtime ONNX dans public/vendor/,
                     # et télécharge une fois dans public/models/ le modèle de noms (~110 Mo)
                     # et les modèles OCR PaddleOCR (~31 Mo, empreinte SHA-256 vérifiée)
npm run dev          # http://localhost:5173
npm run build        # site statique dans web/dist/, à servir depuis n'importe quel dossier
```

Il suffit de glisser ses documents dans la fenêtre : historiques
d'observations, comptes rendus, courriers, en **PDF** (même scannés), en
**Word** (.docx) ou en **texte** (.txt). Une note peut aussi être **collée**
directement (« Coller du texte »). Word et texte sont mis en page en PDF à
l'ouverture, dans le navigateur, puis suivent exactement le même chemin.
Pour chaque document :

1. **Lecture** : couche texte du PDF, ou OCR local pour les scans : PaddleOCR
   (PP-OCRv6), qui repère chaque ligne de la page, colonnes d'en-tête et
   marges comprises, même légèrement inclinée. Tesseract sert de secours si
   ses modèles n'ont pas pu être installés.
2. **Détection** : noms (rôle deviné d'après le contexte : patient, proche,
   soignant), IPP, NIR (clé vérifiée), n° de dossier, téléphones, e-mails,
   adresses, villes, établissements, date de naissance (seule l'année est
   gardée). Puis, en arrière-plan, un modèle d'IA local de reconnaissance des
   noms (CamemBERT-NER, quantifié, exécuté dans le navigateur) relit chaque
   page. Toute valeur trouvée une fois est recherchée dans tous les documents
   déposés.
3. **Relecture** : surlignages cliquables sur la page, liste par personne,
   ajout d'une zone en traçant un cadre.
4. **Masquage dans le PDF lui-même** (MuPDF/WebAssembly) avec étiquettes
   cohérentes, puis vérification du fichier produit. Ensuite, téléchargement
   du PDF ou de son texte (.txt), et export chiffré de la table de
   correspondance.

Aucune donnée ne quitte le poste : le moteur PDF, l'OCR et les modèles sont
servis avec l'application. Le navigateur les met en cache après la première
visite.

### Analyse par IA (documents vérifiés uniquement)

Une fois un document pseudonymisé et vérifié, « Analyser le dossier » envoie à
un modèle multimodal en ligne les **images des pages pseudonymisées** et leur
texte, lignes numérotées. Le modèle est choisi dans « IA en ligne » : OpenRouter
avec zéro conservation, ou un point d'accès HDS de l'établissement compatible
OpenAI.

1. **Découpage en observations** : le modèle voit la mise en page. Il
   distingue l'encadré répété d'une nouvelle observation, et recolle une
   observation coupée par un saut de page. Il cite chaque début et fin en
   « page / ligne ». Du code vérifie ensuite la réponse (bornes, ordre,
   chevauchements, dates).
2. **Frise chronologique** : six pistes (consommations, psychopathologie,
   somatique, médicaments, prises en charge, événements de vie). Chaque
   événement cite ses observations sources. Un événement sans source ou mal
   daté est écarté.
3. **Retour à la source** : cliquer un événement ouvre la page
   pseudonymisée, avec l'observation surlignée. Une vue tableau est aussi
   disponible.

4. **Frise ré-identifiée, sur le poste** : les vrais noms et la date de
   naissance reviennent depuis la table locale (bascule « Noms réels /
   Pseudonymes »), les antécédents racontés par l'âge sont datés ici. La
   frise s'exporte en page HTML (pseudonymisée, ou marquée « identifiante »)
   et l'analyse s'enregistre en `.json` pseudonymisé, à rouvrir plus tard
   avec la table chiffrée `.axkey` (« Rouvrir une analyse »).

5. **Frise par consensus (facultatif)** : dans « IA en ligne », section
   « Construction de la frise », deux ou trois modèles lisent le dossier
   chacun de leur côté, sur le même découpage. Ce qu'ils trouvent ensemble
   est gardé ; un modèle arbitre ne reçoit que les désaccords et les
   observations qu'ils citent, et garde, corrige ou écarte chacun. La frise
   indique le nombre d'accords et de décisions de l'arbitre, et chaque
   événement dit d'où il vient. Un désaccord que l'arbitre n'a pas tranché
   est gardé, signalé « non arbitré ».

### Où sont les données

- Un **parcours** en six étapes, sous la barre du haut, indique pour chacune
  où sont les données : « Ce poste » ou « En ligne · ZDR ».
- L'**indicateur** de la barre du haut dit en permanence ce qui est sorti :
  « Tout reste sur ce poste », « Envoi en cours → openrouter.ai », « N envois
  pseudonymisés ».
- Le **journal des envois** liste chaque requête (destination, modèle, ZDR,
  taille, images, durée, coût) et montre exactement ce qui part, texte et
  pages. Chaque envoi est relu sur le poste : nombre de valeurs réelles
  (éléments masqués à la relecture) retrouvées dans le texte, attendu 0.
  Les refus de la garde y figurent aussi.

### Démonstration (données fictives, sans clé)

L'accueil propose cinq dossiers entièrement inventés, dont un dossier long de
26 pages (neuf ans de suivi, lu en quatre lots puis regroupé). Lecture, détection,
relecture, masquage et vérification s'exécutent pour de vrai ; l'analyse IA
rejoue les réponses enregistrées d'un vrai passage du modèle
(`web/public/demo/`, construit par `scripts/build-demo.ts`) : la garde, les
requêtes, les contrôles et la ré-identification tournent, seul le réseau est
remplacé. Trois enregistrements par dossier court (Claude Sonnet 5.5, GPT-6
Luna et Claude Haiku 5.5) montrent l'écart de qualité et de coût ; le dossier
long vient avec son passage sans appel payant (coût estimé).

```bash
cd web && npx vite-node scripts/build-demo.ts --runs=age1,bench/openai__gpt-6-luna,bench/anthropic__claude-haiku-5.5
```

### Bibliothèque de dossiers déjà analysés

`?library=<chemin>/library.json` ouvre l'application avec une barre latérale
de dossiers. Chacun passe sur le poste par la détection, le masquage et la
vérification, puis son analyse enregistrée (observations et frise) s'affiche
sans appel au modèle. L'onglet « Observations » montre le découpage dont la
frise est issue. Bibliothèque des dossiers fictifs, en deux groupes : les 6
dossiers longs (20 à 30 pages), puis les 14 dossiers courts :

```bash
cd web && npx vite-node scripts/build-library.ts   # → public/library/, ouvrir ?library=library/library.json
```

### Choix du modèle et coût

Banc d'essai de modèles via OpenRouter (05/11/2026), tous en zéro
conservation : rappel sur les 14 dossiers fictifs
([comparaison](data/processed/frise/comparaison-modeles.md)), coût moyen
mesuré sur 6 dossiers réels, et part de la frise de Sonnet retrouvée sur ces
mêmes dossiers réels (accord, faute de vérité de référence).

| Modèle | Rappel (fictifs) | Coût d'un dossier réel | Frise de Sonnet retrouvée (réels) |
|---|---|---|---|
| Claude Sonnet 5.5 (défaut) | 88 % | 1,17 $ | – |
| Sonnet pour la frise, Haiku pour le découpage | 86 % | ≈ 0,74 $ (estimé) | – |
| DeepSeek V4.1 Flash | 81 % | 0,19 $ | 24 %, 2 dossiers sur 6 sans réponse |
| **GPT-6 Luna** | 79 % | **0,05 $** | 45 % |
| GPT-6 Luna Pro | 77 % | 0,12 $ | 42 % |
| Claude Haiku 5.5 | 75 % | 0,08 $ | 50 % |
| MiMo-V2.6-Flash | 75 % | – | sans réponse sur les dossiers longs |
| GPT-5.6 Luna | 74 % | 0,09 $ | 39 % |
| Gemma 4 31B | 61 % | 0,02 $ | 27 % |
| Mistral Small | 54 % | 0,04 $ | 28 % |
| Gemini 3.5 Flash Lite | 47 % | 0,10 $ | 17 % |

Le texte seul, sans les images des pages, ne change presque rien pour Haiku
(76 % au lieu de 75 % sur les fictifs, 45 % au lieu de 50 % sur les réels, à
peine moins cher). Écartés : Kimi K3 (plus cher que Sonnet), Qwen3.8 27B
(0,95 $ et des réponses vides), MiniMax M3.1 Flash et Ling 3.0 Flash (plus de
15 minutes par dossier fictif), GLM-5.3 Flash et gpt-oss-120b (frises
incomplètes sur les vrais dossiers). Qwen3.7 Flash n'a pas de point d'accès en
zéro conservation. Les modèles qui raisonnent avant de répondre peuvent
s'emballer sur les dossiers longs (réponse vide au bout de 131 000 jetons) :
l'application réessaie une fois une réponse vide ou illisible.

```bash
cd web && npx vite-node scripts/run-frise.ts --model=<id> [--segment-model=<id>] [--text-only] [--resume] --out=bench/<id avec __>
uv run python scripts/compare_models.py
```

Frise par consensus (06/11/2026, [comparaison](data/processed/frise/comparaison-consensus.md)),
lecteurs GPT-6 Luna et Claude Haiku 5.5 sur la segmentation de Haiku :

| Passage | Rappel (fictifs) | Coût de la frise d'un dossier réel | Frise de Sonnet retrouvée (réels) |
|---|---|---|---|
| lots de 24 000 caractères, arbitre Sonnet | 80 % | 0,45 $ | 58 % |
| lots de 24 000 caractères, arbitre Haiku | 81 % | – | – |
| **lots de 8 000 caractères, arbitre Haiku** | – | **0,13 $** | **67 %** |
| lots de 8 000 caractères, arbitre Sonnet | 82 % | – | – |

L'arbitre fait à peu près aussi bien que la simple réunion des lectures ;
l'arbitre Sonnet ne vaut pas son prix. Le levier est la taille des lots : en
8 000 caractères, chaque lecteur bon marché retrouve environ 11 points de plus
de la frise de Sonnet sur les dossiers réels. Par défaut l'application garde un
seul modèle et des lots de 24 000 caractères.

```bash
cd web && npx vite-node scripts/run-frise.ts --readers=<id>,<id> --arbiter=<id> [--chars=8000] \
  --observations-from=bench/anthropic__claude-haiku-5.5 --out=consensus/<nom>
uv run python scripts/score_consensus.py data/processed/frise/consensus/<nom>
```

## Installation (Python)

```bash
uv sync
```

## Tests

L'intégration continue lance les tests web et Python, la vérification des types
et ruff sur chaque pull request et chaque push ; le site n'est déployé que s'ils
passent. Les tests de bout en bout (`npm run e2e`) se lancent à la main.

```bash
uv run pytest tests/ -v                        # Python
uv run ruff check && uv run pyright            # style et types (Python)
cd web && npm run typecheck                    # types (web)
cd web && npm test                             # règles, masquage et vérification sur les documents fictifs
cd web && npm run e2e                          # parcours complet dans Chromium, aucune requête externe
uv run python scripts/make_synthetic_pdfs.py   # régénère les PDF fictifs
uv run python scripts/make_synthetic_texts.py  # puis la note Word et la note texte fictives
uv run python scripts/make_fictional_dossiers.py  # puis les dossiers cliniques fictifs
```

### Qualité de la pseudonymisation (documents fictifs)

```bash
cd web && npx vite-node scripts/eval-pseudonymisation.ts --history   # rien n'est envoyé
```

Compare le PDF masqué aux identifiants plantés de `ground_truth.json` et du
[jeu figé](data/anonymized/jeu-fige/README.md), et écrit
[`data/processed/pseudonymisation/rapport.md`](data/processed/pseudonymisation/rapport.md).
Lecture : [docs/evaluation-pseudonymisation.md](docs/evaluation-pseudonymisation.md).

### Qualité de la frise (modèle réel, dossiers fictifs)

```bash
cd web && OPENROUTER_API_KEY=... npx vite-node scripts/run-frise.ts --out=run1   # masquage, découpage, frise
uv run python scripts/score_frise.py                                             # note contre verite.json
```

Le premier script suit le chemin de l'application sur chaque dossier de
`data/anonymized/dossiers/` et garde les réponses du modèle dans
`data/processed/frise/run1/`. Le second compare chaque frise à la frise
attendue de `verite.json` et écrit `data/processed/frise/rapport.md`.

#### Dossiers longs, sans appel payant

La frise est évaluée sur six dossiers fictifs de la taille des vrais
([`data/anonymized/dossiers-longs/`](data/anonymized/dossiers-longs/README.md) :
21 à 26 pages, une observation d'entrée qui retrace le parcours, des éléments
révélés tard). Les demandes que l'application enverrait sont écrites dans des
fichiers et répondues par des agents, une demande chacun (SPEC.md, « Dossiers
longs »). Les 33 demandes et leurs réponses sont dans
`data/processed/frise/answers/longs-regroupe1/` : le passage se rejoue à
l'identique, sans rien envoyer, tant que les consignes ne changent pas :

```bash
cd web && npx vite-node scripts/run-frise.ts --root=dossiers-longs --answers=../data/processed/frise/answers/longs-regroupe1 --consolidate --out=longs/regroupe1
uv run python scripts/score_frise.py --root=dossiers-longs data/processed/frise/longs/regroupe1   # → rapport-longs.md
uv run python scripts/check_long_dossier.py                                                       # contrôle des dossiers
```

Résultat ([rapport](data/processed/frise/rapport-longs.md)) : 468 des 532
événements attendus retrouvés (88 %), autant pour les antécédents rapportés à
l'entrée (87 %) que pour les éléments révélés tard (87 %) ; chaque note
découpée par règles, sans appel ; environ 0,57 $ par dossier au prix de l'API
(estimation). Le regroupement des doublons ramène la frise de 725 à 553 pistes
(404 attendues) et la borne basse de précision de 40 % à 55 %.

Frise interactive (une page HTML autonome, lisible sur téléphone), à partir
d'un passage, avec le texte complet des notes (identités masquées) :

```bash
uv run python scripts/render_frise.py data/processed/frise/run1/opiaces-tso.json \
    --notes data/anonymized/dossiers/opiaces-tso -o data/processed/frise/interactive/opiaces-tso.html
```

Pour l'e2e, soit `npx playwright install chromium`, soit un Chromium déjà
installé : `PW_CHROMIUM=/usr/bin/chromium npm run e2e`.

## État actuel

- ✅ Jalon 1 : pseudonymisation locale des PDF dans le navigateur.
- ✅ Jalon 2 : espace d'analyse (découpage des observations par un modèle
  multimodal, frise chronologique), réservé aux documents vérifiés.
  Testé de bout en bout avec un modèle simulé, puis avec le modèle par
  défaut sur les quatorze dossiers fictifs (3 passages pour les trois
  premiers, 1 pour les onze autres) : chaque note découpée et datée, dans
  les deux mises en page d'historique, 88 % des événements attendus
  retrouvés sur la bonne piste et à la bonne date, chacun avec sa note
  source ([rapport](data/processed/frise/rapport.md) ; frises interactives
  dans `data/processed/frise/interactive/`). À évaluer encore sur des
  dossiers réels.
- ✅ Dossiers longs : six dossiers fictifs de 21 à 26 pages, découpage par
  règles des exports connus, regroupement des doublons d'une frise lue en
  plusieurs lots, évaluation sans appel payant : 88 % des 532 événements
  attendus ([rapport](data/processed/frise/rapport-longs.md)).
- ✅ Démonstration de bout en bout sur données fictives, journal des envois,
  ré-identification locale, export et réouverture d'une analyse.
- ⏳ Jalon 3 : questions sur le dossier avec renvoi à la page source.
- 🎯 Périmètre validé pour l'instant : **PDF avec couche texte, Word, texte
  et texte collé**. Les scans
  passent par PaddleOCR et sont masqués, mais leur évaluation est remise à
  plus tard : **la relecture humaine doit les vérifier**.
- 🔜 Plus tard : les scans (PDF image), puis l'écriture manuscrite
  (ordonnances, annotations), lue de travers par l'OCR et masquée seulement
  si un indice l'entoure (« Mr. », « Dr »).

## Citer

Voir [`CITATION.cff`](CITATION.cff) ; la version 0.1.0 correspond à l'étiquette
`v0.1.0`.

## Licence

Code du projet sous licence MIT. L'application web embarque MuPDF
(AGPL-3.0, Artifex) pour le masquage dans le PDF : l'application web,
distribuée dans son ensemble, doit donc respecter l'AGPL, ce que fait la
publication de ce dépôt.
