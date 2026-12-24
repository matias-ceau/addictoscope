# Évaluation de la pseudonymisation locale

Mesure du 24/12/2026, version 0.1.0. Tout est **fictif** : documents, noms et
numéros. Détail complet, régénérable :
[`data/processed/pseudonymisation/rapport.md`](../data/processed/pseudonymisation/rapport.md).

## En bref

- **Sur les documents qui ont servi à corriger les règles** : 681 identifiants
  plantés sur 682 retirés (99,8 %). Ce chiffre dit que rien n'a régressé. Il
  ne dit pas ce que l'outil ferait sur un document nouveau.
- **Avec les règles d'avant l'arrivée des six dossiers longs**, donc non
  corrigées sur eux : 303 sur 311 (97,4 %) ; 73,7 % seulement pour les
  adresses. C'est le meilleur indice disponible de ce qui échappe à une
  première rencontre.
- **Masques posés à tort** : 78 sur 4 357 (1,7 %).
- La relecture humaine reste obligatoire.

## Méthode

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
  mises en page, un seul document scanné, quatre NIR, six e-mails. Un 4/4 ne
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
- Manuscrit et images collées dans une page de texte : non évalués.

Ces chiffres **ne démontrent pas une conformité au RGPD** et ne remplacent ni
la relecture humaine, ni l'avis du DPO
([note RGPD](rgpd-pseudonymisation.md)).
