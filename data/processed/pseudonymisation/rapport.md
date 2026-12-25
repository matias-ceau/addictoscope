# Pseudonymisation locale : mesure sur les documents fictifs

Généré par `web/scripts/eval-pseudonymisation.ts`. Lecture et limites : `docs/evaluation-pseudonymisation.md`.

32 documents, 204 pages, 682 identifiants plantés distincts par document, 4206 occurrences.

## Rappel par type

« Retirés » : l'identifiant n'est plus lisible nulle part dans le document masqué. « Occurrences » : mentions entièrement couvertes par un masque.

« Jeu figé » : dix autres documents, écrits sans connaître les règles et jamais utilisés pour les corriger (règles + modèle local). Détail plus bas.

| Type | Retirés, règles seules | Retirés, règles + modèle local | Occurrences, règles seules | Occurrences, règles + modèle local | Occurrences, jeu figé |
|---|---|---|---|---|---|
| Nom de famille | 262/262 (100,0 %) | 262/262 (100,0 %) | 1836/1836 (100,0 %) | 1836/1836 (100,0 %) | 75/79 (94,9 %) |
| Prénom | 254/254 (100,0 %) | 254/254 (100,0 %) | 1582/1582 (100,0 %) | 1582/1582 (100,0 %) | 79/86 (91,8 %) |
| Date de naissance | 32/32 (100,0 %) | 32/32 (100,0 %) | 215/215 (100,0 %) | 215/215 (100,0 %) | 5/10 (50,0 %) |
| IPP | 23/23 (100,0 %) | 23/23 (100,0 %) | 195/195 (100,0 %) | 195/195 (100,0 %) | 1/1 (100,0 %) |
| NIR | 4/4 (100,0 %) | 4/4 (100,0 %) | 4/4 (100,0 %) | 4/4 (100,0 %) | 4/4 (100,0 %) |
| N° de dossier ou de séjour | 25/25 (100,0 %) | 25/25 (100,0 %) | 197/197 (100,0 %) | 197/197 (100,0 %) | 3/7 (42,8 %) |
| N° professionnel (RPPS, ADELI) | – | – | – | – | 3/3 (100,0 %) |
| Téléphone | 35/35 (100,0 %) | 35/35 (100,0 %) | 37/37 (100,0 %) | 37/37 (100,0 %) | 20/20 (100,0 %) |
| E-mail | 6/6 (100,0 %) | 6/6 (100,0 %) | 6/6 (100,0 %) | 6/6 (100,0 %) | 6/6 (100,0 %) |
| Adresse | 40/40 (100,0 %) | 40/40 (100,0 %) | 132/132 (100,0 %) | 132/132 (100,0 %) | 0/15 (0,0 %) |
| Commune | – | – | – | – | 12/18 (66,6 %) |
| Autre (employeur) | 0/1 (0,0 %) | 0/1 (0,0 %) | 0/2 (0,0 %) | 0/2 (0,0 %) | 0/12 (0,0 %) |
| Association | – | – | – | – | 0/7 (0,0 %) |
| Surnom ou plaque | – | – | – | – | 4/5 (80,0 %) |
| Total | 681/682 (99,8 %) | 681/682 (99,8 %) | 4204/4206 (99,9 %) | 4204/4206 (99,9 %) | 212/273 (77,6 %) |

## Oublis, règles seules

- `dossiers-longs/cocaine-cadre/historique.pdf` : Médivia (Autre (employeur)), 2/2 occurrences non masquées — « ors d'une soirée d'anciens collègues de Médivia : "deux traces, et puis toute » ; « UDRIE, 45 ans, ancien cadre commercial (Médivia, matériel médical), marié, de »

## Oublis, règles + modèle local

- `dossiers-longs/cocaine-cadre/historique.pdf` : Médivia (Autre (employeur)), 2/2 occurrences non masquées — « ors d'une soirée d'anciens collègues de Médivia : "deux traces, et puis toute » ; « UDRIE, 45 ans, ancien cadre commercial (Médivia, matériel médical), marié, de »

## Texte masqué hors identifiants plantés

La vérité ne liste ni les villes, ni les établissements et leurs coordonnées, ni tous les prénoms : la plupart de ces masques sont justifiés. « Erreur » : jugé à la main (`web/scripts/eval-lib.ts`).

| | Masques | Avec du texte hors vérité | Dont erreurs | Part d'erreurs |
|---|---|---|---|---|
| Règles seules | 4352 | 1312 | 68 | 1,5 % |
| Règles + modèle local | 4357 | 1322 | 78 | 1,7 % |

Liste (règles + modèle local) :

| Jugement | Catégorie | Texte | Masques | Documents | Exemple |
|---|---|---|---|---|---|
| **erreur** | ADRESSE | résidence de | 1 | 1 | depuis mars. Jugement du JAF le 16/06 : résidence de Manon chez sa mère, droit de visite |
| **erreur** | ADRESSE | Bail au seul | 1 | 1 | ARRABOS Steeve, maison louée à Floirac (7 impasse des Bruyères). Bail au seul nom de Monsieur. Elle n'a pas |
| **erreur** | ADRESSE | 115 place réservée Elle abord refusé | 1 | 1 | ir à la halte de nuit femmes (accord du 115, place réservée). Elle a d'abord refusé, puis accepté "pour une nuit" |
| **erreur** | ADRESSE | 2019 rue de 2019 2021 tente | 1 | 1 | /30 au SSR. Social : expulsion le 16/04/2019, rue de 2019 à 2021 (tente, squats, hôtel 115 au confine |
| **erreur** | ETABLISSEMENT | CMP et CSAPA | 2 | 1 | ychotique induit par le cannabis, suivi CMP et CSAPA" (repris du dossier MDPH init |
| **erreur** | ETABLISSEMENT | CMP Dr | 1 | 1 | t de sortie : rispéridone 4 mg/j. Suivi CMP Dr BALLION, première consultation le 20/ |
| **erreur** | NAISSANCE | 28 01 2021 | 3 | 1 | lusions : Arrêt de la cocaïne depuis le 28/01/2021. Stratégies vis-à-vis du crav |
| **erreur** | PERSONNE | Noël | 23 | 9 | e fin d'année difficiles : elle a passé Noël chez sa sœur, où elle "a bu q |
| **erreur** | PERSONNE | Iris | 9 | 1 | hotique à l'été 2020 (SDT, pavillon Les Iris, 24/08 au 06/10/2020), alors |
| **erreur** | PERSONNE | Pte | 6 | 1 | ELSA le 20/11/2018 à 10:15 Appel UHCD. Pte HOURQUEBIE vue a l'UHCD. Amenee par les |
| **erreur** | PERSONNE | Prénom | 1 | 1 | liaison - Consultation addictologie Nom BOUVIER Prénom Kévin Né le 03/02/1991 IPP 00784512 |
| **erreur** | PERSONNE | Finnegan | 1 | 1 | rome de sevrage néonatal à J2, score de Finnegan maximal à 11 : morphine orale |
| **erreur** | PERSONNE | Prochaska | 1 | 1 | ivation : stade de la préparation selon Prochaska ; il a déjà supprimé une part |
| **erreur** | PERSONNE | Noel | 1 | 1 | galette" (crack) "quelques fois depuis Noel", fume "avec Jeannot", "pas t |
| **erreur** | PERSONNE | pte | 1 | 1 | ste dans le hall (alcoolise, calme). La pte s'inquiete pour lui "il va pa |
| **erreur** | SOIGNANT | PPC | 18 | 1 | cool depuis janvier 2024. Douleur 4/10. PPC toutes les nuits. Thymie bonn |
| **erreur** | SOIGNANT | urgences | 7 | 1 | pris irregulierement. TDM cerebrale aux urgences : pas de lesion aigue. Alcool |
|  | ADRESSE | 17 allée des Fictifs | 26 | 6 | CH FICTIF DES TILLEULS 17, allée des Fictifs BP 60417 33998 BORDEAUX CEDEX |
|  | ADRESSE | BP 60417 | 26 | 6 | CTIF DES TILLEULS 17, allée des Fictifs BP 60417 33998 BORDEAUX CEDEX Tel. 05. |
|  | ADRESSE | 11 allée des Fictifs | 26 | 1 | RE HOSPITALIER FICTIF DES GRAVES-HAUTES 11, allée des Fictifs BP 50311 33401 TALENCE CEDEX |
|  | ADRESSE | BP 50311 | 26 | 1 | DES GRAVES-HAUTES 11, allée des Fictifs BP 50311 33401 TALENCE CEDEX Tel. 05.0 |
|  | ADRESSE | allée des Fictifs | 26 | 1 | NTRE HOSPITALIER FICTIF DU MOULIN-BLANC 8, allée des Fictifs BP 70208 33708 MÉRIGNAC CEDEX |
|  | ADRESSE | BP 70208 | 26 | 1 | IF DU MOULIN-BLANC 8, allée des Fictifs BP 70208 33708 MÉRIGNAC CEDEX Tel. 05. |
|  | ADRESSE | 25 allée des Fictifs | 24 | 1 | CH FICTIF DE L'ESTEY 25, allée des Fictifs BP 70125 33998 BORDEAUX CEDEX |
|  | ADRESSE | BP 70125 | 24 | 1 | FICTIF DE L'ESTEY 25, allée des Fictifs BP 70125 33998 BORDEAUX CEDEX Tel. 05. |
|  | ADRESSE | allée des Fictifs 33210 LANGON | 22 | 2 | S COTEAUX Pôle d'addictologie - CSAPA - 3, allée des Fictifs - 33210 LANGON Tél. 05 00 21 43 65 Finess 33 |
|  | ADRESSE | allée des Fictifs 33700 MÉRIGNAC | 22 | 1 | PALOMBES Pôle d'addictologie - CSAPA - 4, allée des Fictifs - 33700 MÉRIGNAC Tél. 05 00 31 52 60 Finess 33 |
|  | ADRESSE | allée des Fictifs 33800 BORDEAUX | 21 | 1 | ALOMBIÈRE Pôle d'addictologie - CSAPA - 4, allée des Fictifs - 33800 BORDEAUX Tél. 05 00 47 18 26 Finess 33 |
|  | ADRESSE | 21 rue des Fictifs 33300 BORDEAUX | 8 | 2 | CSAPA FICTIF LE GRAND LARGE 21, rue des Fictifs - 33300 BORDEAUX Tél. 05 00 00 00 21 Finess 33 |
|  | ADRESSE | impasse des Fictifs 33400 TALENCE | 8 | 3 | CSAPA FICTIF LES ROSEAUX 6, impasse des Fictifs - 33400 TALENCE Tél. 05 00 00 00 36 Finess 33 |
|  | ADRESSE | allée des Fictifs 33000 BORDEAUX | 4 | 1 | CTIF DU BOIS-JOLI Pôle d'addictologie - 2, allée des Fictifs - 33000 BORDEAUX Tél. 05 00 12 34 56 Finess 33 |
|  | ADRESSE | quai des Fictifs 33100 BORDEAUX | 3 | 1 | CSAPA FICTIF LA PASSERELLE 8, quai des Fictifs - 33100 BORDEAUX Tél. 05 00 00 00 01 Finess 33 |
|  | ADRESSE | allée des Platanes 33170 GRADIGNAN | 2 | 1 | CENTRE HOSPITALIER FICTIF DES GRAVES 4, allée des Platanes - 33170 GRADIGNAN Tel. 05.00.00.00.00 Finess 33 |
|  | ADRESSE | cours des Fictifs 33000 BORDEAUX | 2 | 1 | ALE - CONSULTATION JEUNES CONSOMMATEURS 3, cours des Fictifs - 33000 BORDEAUX Tél. 05 00 00 00 02 Finess 33 |
|  | ADRESSE | appt 12 | 1 | 1 | nouvelle adresse depuis le 01/02/2020 : résidence Les Tilleuls, appt 12, 33210 LANGON (loyer 520 €, A |
|  | ADRESSE | appt 23 | 1 | 1 | 6/1979 N° de séjour 23040900214 Adresse Résidence Les Hortensias, appt 23, 33700 MÉRIGNAC Personne à pr |
|  | ADRESSE | résidence | 1 | 1 | Bègles depuis 2010, appartement en HLM (résidence Les Mouettes). Vit depuis 2017 avec M. Jea |
|  | ADRESSE | résidence appt 23 | 1 | 1 | al. Mme HOURQUEBIE Sylvette, domiciliée résidence Les Mouettes, appt 23, 9 rue Ferdinand-Fictif, 3313 |
|  | ETABLISSEMENT | 33 99995 | 34 | 3 | 300 BORDEAUX Tél. 05 00 00 00 21 Finess 33 0 99995 8 FAURIEL MELODIE N° dossier 20 |
|  | ETABLISSEMENT | 33 99997 | 30 | 7 | RDEAUX CEDEX Tel. 05.00.00.04.17 Finess 33 0 99997 3 Siret 200 000 417 00010 FICHE |
|  | ETABLISSEMENT | 33 99994 | 29 | 4 | 3400 TALENCE Tél. 05 00 00 00 36 Finess 33 0 99994 1 SOUBIRAN JOSETTE N° dossier 2 |
|  | ETABLISSEMENT | 33 99996 | 28 | 2 | 000 BORDEAUX Tél. 05 00 00 00 02 Finess 33 0 99996 6 PEYRAUBE OCEANE N° 2024-0112 |
|  | ETABLISSEMENT | CH FICTIF DES TILLEULS | 26 | 6 | CH FICTIF DES TILLEULS 17, allée des Fictifs BP 6041 |
|  | ETABLISSEMENT | 200 000 417 00010 | 26 | 6 | 5.00.00.04.17 Finess 33 0 99997 3 Siret 200 000 417 00010 FICHE D'OBSERVATIONS LABORDER |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DES GRAVES HAUTES | 26 | 1 | CENTRE HOSPITALIER FICTIF DES GRAVES-HAUTES 11, allée des Fictifs BP 5031 |
|  | ETABLISSEMENT | 200 000 311 00014 | 26 | 1 | 5.00.00.03.11 Finess 33 0 99995 1 Siret 200 000 311 00014 FICHE D'OBSERVATIONS PEYRUCAT |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DU MOULIN BLANC | 26 | 1 | CENTRE HOSPITALIER FICTIF DU MOULIN-BLANC 8, allée des Fictifs BP 70208 |
|  | ETABLISSEMENT | 200 000 208 00017 | 26 | 1 | 5.00.00.52.08 Finess 33 0 99996 8 Siret 200 000 208 00017 FICHE D'OBSERVATIONS LARTIGAU |
|  | ETABLISSEMENT | CH FICTIF DE ESTEY | 24 | 1 | CH FICTIF DE L'ESTEY 25, allée des Fictifs BP 7012 |
|  | ETABLISSEMENT | 33 99961 | 24 | 1 | RDEAUX CEDEX Tel. 05.00.00.25.00 Finess 33 0 99961 4 Siret 200 000 625 00010 FICHE |
|  | ETABLISSEMENT | 200 000 625 00010 | 24 | 1 | 5.00.00.25.00 Finess 33 0 99961 4 Siret 200 000 625 00010 FICHE D'OBSERVATIONS HONTABAT |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DES PALOMBES | 23 | 2 | CENTRE HOSPITALIER FICTIF DES PALOMBES Pôle d'addictologie - CSAPA - |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DES COTEAUX | 22 | 2 | CENTRE HOSPITALIER FICTIF DES COTEAUX Pôle d'addictologie - CSAPA - |
|  | ETABLISSEMENT | 33 99975 | 22 | 1 | 700 MÉRIGNAC Tél. 05 00 31 52 60 Finess 33 0 99975 4 LASSUDRIE GREGOIRE Admission |
|  | ETABLISSEMENT | 33 99981 | 21 | 1 | 33210 LANGON Tél. 05 00 21 43 65 Finess 33 0 99981 2 BROUSTAUT THIERRY Admission A |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DE LA PALOMBIÈRE | 21 | 1 | CENTRE HOSPITALIER FICTIF DE LA PALOMBIÈRE Pôle d'addictologie - CSAPA - |
|  | ETABLISSEMENT | CSAPA FICTIF LES ROSEAUX | 9 | 4 | CSAPA FICTIF LES ROSEAUX 6, impasse des Fictifs - 3340 |
|  | ETABLISSEMENT | CSAPA FICTIF LE GRAND LARGE | 8 | 2 | CSAPA FICTIF LE GRAND LARGE 21, rue des Fictifs - 33300 B |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DU BOIS JOLI | 5 | 2 | CENTRE HOSPITALIER FICTIF DU BOIS-JOLI Pôle d'addictologie - 2, allé |
|  | ETABLISSEMENT | CAARUD La Passerelle | 5 | 1 | numéro n'est plus attribué"). Appel au CAARUD La Passerelle : la connaissent, elle passe |
|  | ETABLISSEMENT | CSAPA FICTIF LA PASSERELLE | 3 | 1 | CSAPA FICTIF LA PASSERELLE 8, quai des Fictifs - 33100 B |
|  | ETABLISSEMENT | 33 99998 | 3 | 1 | 100 BORDEAUX Tél. 05 00 00 00 01 Finess 33 0 99998 1 ROUQUETTE STEVEN N° dossier 2 |
|  | ETABLISSEMENT | Clinique du Tourne | 3 | 2 | cipe du SSR addictologique de Cadillac (Clinique du Tourne) pour une entrée le 10/05. Pa |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DES GRAVES | 2 | 1 | CENTRE HOSPITALIER FICTIF DES GRAVES 4, allée des Platanes - 33170 |
|  | ETABLISSEMENT | 33 99999 | 2 | 1 | 70 GRADIGNAN Tel. 05.00.00.00.00 Finess 33 0 99999 9 MARCHAND SYLVIE Admission A12 |
|  | ETABLISSEMENT | CSAPA FICTIF ESCALE | 2 | 1 | CSAPA FICTIF L'ESCALE - CONSULTATION JEUNES CONSOMM |
|  | ETABLISSEMENT | Clinique des Iris | 2 | 2 | italier plus ancien, en mars 2011, à la Clinique des Iris (Lormont), dont le compte ren |
|  | ETABLISSEMENT | Clinique Fictive Saint | 1 | 1 | Clinique Fictive Saint-Exupéry - Service d'addictolo |
|  | ETABLISSEMENT | Hôpital Fictif du Bassin | 1 | 1 | Hôpital Fictif du Bassin - Consultations Patient Sylvi |
|  | ETABLISSEMENT | EHPAD Les Glycines | 1 | 1 | nelle et financière. Aide-soignante à l'EHPAD Les Glycines (CDI), en arrêt maladie depui |
|  | ETABLISSEMENT | CLINIQUE FICTIVE DES DUNES | 1 | 1 | CLINIQUE FICTIVE DES DUNES - SERVICE DES URGENCES Compte |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DE LA GARONNE | 1 | 1 | CENTRE HOSPITALIER FICTIF DE LA GARONNE - URGENCES ADULTES Compte ren |
|  | ETABLISSEMENT | CENTRE HOSPITALIER FICTIF DE ESTEY | 1 | 1 | CENTRE HOSPITALIER FICTIF DE L'ESTEY Centre d'évaluation et de tra |
|  | ETABLISSEMENT | SSR des Pins Gris | 1 | 1 | asserelle (depuis 2019), CHRS Le Fanal, SSR des Pins-Gris, curatrice (Association tutél |
|  | NAISSANCE | 04 10 2019 | 3 | 1 | en 2019. Grossesse en 2019, Lina née le 04/10/2019 (syndrome de sevrage néonatal |
|  | NAISSANCE | 14 10 2025 | 1 | 1 | s photos : son petit-fils Noé est né le 14/10/2025, "trois kilos deux, il a mes |
|  | NAISSANCE | 17 08 2014 | 1 | 1 | ée. Famille : fils Enzo GARRABOS, né le 17/08/2014, placé à l'ASE depuis novembr |
|  | PERSONNE | Claire | 1 | 1 | 26/01/2024 — Entretien psychologue (Mme ROUSSEL Claire) Travail sur les situations à |
|  | PERSONNE | Roger | 1 | 1 | déclaré. Antécédents familiaux : père (Roger, 71 ans, ancien maçon) "buveu |
|  | PERSONNE | Solange | 1 | 1 | re fictive de Gironde (mandataire : Mme Solange BARRÈRE). Mme HOURQUEBIE "soulagée et |
|  | SOIGNANT | Anne | 3 | 1 | ERVATIONS Edité le 03/09/2024 10:12 par LEROY Anne Page 1 /2 Observation psychia |
|  | SOIGNANT | Pierre | 1 | 1 | u 02/04/2024 (Urgence : Bas) Validé par DURAND Pierre - Psychiatre le 03/04/2024 à |
|  | SOIGNANT | Michel | 1 | 1 | modification le 06/05/2024 à 17:40 par FAURE Michel - Psychiatre Observations : A |
|  | SOIGNANT | Hélène | 1 | 1 | CSAPA. Je reste à votre disposition. Dr Hélène BERTIN |
|  | SOIGNANT | Paul | 1 | 1 | ossier D-2024-77812 Médecin référent Dr GARNIER Paul 12/01/2024 — Consultation add |
|  | TEL | 05 00 00 04 17 | 26 | 6 | tifs BP 60417 33998 BORDEAUX CEDEX Tel. 05.00.00.04.17 Finess 33 0 99997 3 Siret 200 |
|  | TEL | 05 00 00 03 11 | 26 | 1 | ctifs BP 50311 33401 TALENCE CEDEX Tel. 05.00.00.03.11 Finess 33 0 99995 1 Siret 200 |
|  | TEL | 05 00 00 52 08 | 26 | 1 | tifs BP 70208 33708 MÉRIGNAC CEDEX Tel. 05.00.00.52.08 Finess 33 0 99996 8 Siret 200 |
|  | TEL | 05 00 00 25 00 | 24 | 1 | tifs BP 70125 33998 BORDEAUX CEDEX Tel. 05.00.00.25.00 Finess 33 0 99961 4 Siret 200 |
|  | TEL | 05 00 31 52 60 | 22 | 1 | allée des Fictifs - 33700 MÉRIGNAC Tél. 05 00 31 52 60 Finess 33 0 99975 4 LASSUDRIE |
|  | TEL | 05 00 21 43 65 | 21 | 1 | , allée des Fictifs - 33210 LANGON Tél. 05 00 21 43 65 Finess 33 0 99981 2 BROUSTAUT |
|  | TEL | 05 00 47 18 26 | 21 | 1 | allée des Fictifs - 33800 BORDEAUX Tél. 05 00 47 18 26 Finess 33 0 99994 1 HOURQUEBI |
|  | TEL | 05 00 00 00 21 | 8 | 2 | , rue des Fictifs - 33300 BORDEAUX Tél. 05 00 00 00 21 Finess 33 0 99995 8 FAURIEL M |
|  | TEL | 05 00 00 00 36 | 8 | 3 | mpasse des Fictifs - 33400 TALENCE Tél. 05 00 00 00 36 Finess 33 0 99994 1 SOUBIRAN |
|  | TEL | 05 00 12 34 56 | 5 | 2 | allée des Fictifs - 33000 BORDEAUX Tél. 05 00 12 34 56 Finess 33 0 99997 4 DESMAZURE |
|  | TEL | 05 00 00 00 01 | 3 | 1 | quai des Fictifs - 33100 BORDEAUX Tél. 05 00 00 00 01 Finess 33 0 99998 1 ROUQUETTE |
|  | TEL | 05 00 00 00 00 | 2 | 1 | lée des Platanes - 33170 GRADIGNAN Tel. 05.00.00.00.00 Finess 33 0 99999 9 MARCHAND |
|  | TEL | 05 00 00 00 02 | 2 | 1 | cours des Fictifs - 33000 BORDEAUX Tél. 05 00 00 00 02 Finess 33 0 99996 6 PEYRAUBE |
|  | VILLE | 33998 BORDEAUX CEDEX | 50 | 7 | TILLEULS 17, allée des Fictifs BP 60417 33998 BORDEAUX CEDEX Tel. 05.00.00.04.17 Finess 33 |
|  | VILLE | 33401 TALENCE CEDEX | 26 | 1 | S-HAUTES 11, allée des Fictifs BP 50311 33401 TALENCE CEDEX Tel. 05.00.00.03.11 Finess 33 |
|  | VILLE | 33708 MÉRIGNAC CEDEX | 26 | 1 | LIN-BLANC 8, allée des Fictifs BP 70208 33708 MÉRIGNAC CEDEX Tel. 05.00.00.52.08 Finess 33 |
|  | VILLE | 33150 CENON | 24 | 3 | (emprunt soldé), 14 rue des Jonquilles, 33150 CENON. Tél. : 06 82 37 51 46. Situa |
|  | VILLE | 33160 SAINT MÉDARD EN JALLES | 23 | 2 | M. AUDEBERT Arnaud, 9 allée des Chênes, 33160 SAINT-MÉDARD-EN-JALLES. Tél : 06 03 77 51 28. Son ép |
|  | VILLE | 33490 SAINT MACAIRE | 22 | 1 | 130 - Addictologie 18 chemin du Pradas, 33490 SAINT-MACAIRE HISTORIQUE DES OBSERVATIONS E |
|  | VILLE | 33140 VILLENAVE ORNON | 10 | 4 | 20 - Addictologie 23 allée des Acacias, 33140 VILLENAVE-D'ORNON FICHE D'OBSERVATIONS Edité le |
|  | VILLE | 33610 CESTAS | 8 | 3 | ans) IPP 0412236685 27 avenue des Pins, 33610 CESTAS HISTORIQUE DES OBSERVATIONS E |
|  | VILLE | 33000 BORDEAUX | 7 | 3 | 4 ans) IPP 0310582297 12 rue des Lilas, 33000 BORDEAUX HISTORIQUE DES OBSERVATIONS E |
|  | VILLE | 33310 LORMONT | 5 | 1 | ans) IPP 0207719354 5 rue des Acacias, 33310 LORMONT HISTORIQUE DES OBSERVATIONS E |
|  | VILLE | 33270 FLOIRAC | 5 | 2 | IPP 0093318452 47 rue Camille Pelletan, 33270 FLOIRAC HISTORIQUE DES OBSERVATIONS E |
|  | VILLE | 33800 BORDEAUX | 4 | 3 | 3 UFH 4321 - CSAPA 12 rue des Tilleuls, 33800 BORDEAUX FICHE D'OBSERVATIONS Edité le |
|  | VILLE | 33130 BÈGLES | 4 | 3 | s) IPP 0102456781 9 impasse des Vignes, 33130 BÈGLES HISTORIQUE DES OBSERVATIONS E |
|  | VILLE | 33850 LÉOGNAN | 3 | 1 | ns) IPP 0418862134 7 allée des Mimosas, 33850 LÉOGNAN HISTORIQUE DES OBSERVATIONS E |
|  | VILLE | 33700 MÉRIGNAC | 2 | 2 | ce 9 ans). Domicile : 22 rue du Lavoir, 33700 MÉRIGNAC, tél 06 37 58 02 14. Antécéde |
|  | VILLE | 33500 LIBOURNE | 2 | 2 | rtement associatif, 6 rue des Tanneurs, 33500 LIBOURNE. Tél. du patient : 07 81 26 4 |
|  | VILLE | 33210 LANGON | 2 | 1 | Dr Olivier PEYRÉ 4 cours des Fontaines 33210 LANGON Copie : Dr Agnès LOUSTAUNAU, |
|  | VILLE | 33600 PESSAC | 1 | 1 | 8451236 Adresse 7 impasse des Mésanges, 33600 PESSAC Téléphone 07 81 22 45 90 Cons |
|  | VILLE | 33450 IZON | 1 | 1 | 063 412 21, demeurant 3 chemin du Port, 33450 IZON. Ancien chauffeur poids lourd |
|  | VILLE | 33380 BIGANOS | 1 | 1 | née le 09/04/1977, 15 rue de la Forge, 33380 BIGANOS. Tél : 06 72 09 84 16. |

## Jeu figé

10 documents (`data/anonymized/jeu-fige`), 15 pages, dont 4 scans. Chaque mention est notée à sa place, même mal lue par l'OCR. « Retirés » est ici plus strict que ci-dessus : toutes les mentions de l'identifiant sont entièrement couvertes. « À tort » : le masque couvre un mot qui n'est ni un identifiant ni une structure de soins, sans jugement à la main.

| | Règles seules | Règles + modèle local |
|---|---|---|
| Occurrences masquées | 168/273 (61,5 %) | 212/273 (77,6 %) |
| Identifiants retirés | 129/218 (59,1 %) | 158/218 (72,4 %) |
| Occurrences, sans communes, employeurs, associations ni surnoms | 156/231 (67,5 %) | 196/231 (84,8 %) |
| Masques à tort | 5/161 (3,1 %) | 16/198 (8,0 %) |
| Passages cliniques touchés par un masque | 2/170 (1,1 %) | 10/170 (5,8 %) |
| Passages cliniques perdus sans être masqués | 11/170 (6,4 %) | 11/170 (6,4 %) |
| Mentions non localisées dans le texte lu | 0 | 0 |

### Oublis (règles + modèle local)

- `01-lettre-liaison-elsa.pdf` : Cabinet de l'Ancienne Forge, 2 bis venelle du Puits-qui-Chante (Adresse), 1/1 — reste « Cabinet de Ancienne Forge bis venelle du Puits qui Chante »
- `01-lettre-liaison-elsa.pdf` : maison éclusière n° 61, chemin de halage (Adresse), 1/1 — reste « maison éclusière »
- `01-lettre-liaison-elsa.pdf` : Ludivine (Prénom), 1/1 — reste « Ludivine »
- `01-lettre-liaison-elsa.pdf` : Tonnellerie Obrist et Fils (Autre (employeur)), 1/1 — reste « Tonnellerie Obrist et Fils »
- `01-lettre-liaison-elsa.pdf` : Harmonie des Cuivres-Bleus (Association), 1/1 — reste « Harmonie des Cuivres Bleus »
- `01-lettre-liaison-elsa.pdf` : Gustave (Prénom), 1/1 — reste « Gustave »
- `02-fax-relais-methadone.pdf` : LE DÛ (Nom de famille), 1/2 — reste « LE DÛ »
- `02-fax-relais-methadone.pdf` : Lannilis (Commune), 1/1 — reste « Lannilis »
- `02-fax-relais-methadone.pdf` : roulotte bleue, lieu-dit Toul ar Groaz (Adresse), 1/1 — reste « roulotte bleue lieu dit Toul ar Groaz »
- `02-fax-relais-methadone.pdf` : conserverie Bro Leon Algues (Autre (employeur)), 1/1 — reste « conserverie Bro Algues »
- `03-demande-admission-smra.pdf` : Bât. Les Flamboyants, esc. 4, appt 1207 (Adresse), 1/1 — reste « Bât Les Flamboyants esc appt 1207 »
- `03-demande-admission-smra.pdf` : Blanchisserie Lys-Azur (Autre (employeur)), 1/1 — reste « Blanchisserie Lys Azur »
- `03-demande-admission-smra.pdf` : Amicale des Cheveux d'Argent (Association), 1/1 — reste « Amicale des Cheveux Argent »
- `04-passage-urgences-gbl.pdf` : DE LA MORANDAIS (Nom de famille), 1/2 — reste « DE LA »
- `04-passage-urgences-gbl.pdf` : Loup (Prénom), 1/1 — reste « Loup »
- `04-passage-urgences-gbl.pdf` : U25-0098812 (N° de dossier ou de séjour), 1/1 — reste « U25 0098812 »
- `04-passage-urgences-gbl.pdf` : péniche Alphonsine II, quai des Mariniers-Perdus, ponton 7 (Adresse), 1/1 — reste « péniche Alphonsine Il quai des Mariniers Perdus ponton »
- `04-passage-urgences-gbl.pdf` : Kelig (Prénom), 1/1 — reste « Kelig »
- `04-passage-urgences-gbl.pdf` : FROMENT (Nom de famille), 1/1 — reste « FROMENT »
- `04-passage-urgences-gbl.pdf` : Désiré (Prénom), 2/2 — reste « Désiré »
- `04-passage-urgences-gbl.pdf` : 3e étage gauche, 19 passage des Trois-Bobines (Adresse), 1/1 — reste « 3e étage gauche 19 passage des Trois Bobines »
- `04-passage-urgences-gbl.pdf` : agence Papier-Carbone (Autre (employeur)), 1/1 — reste « agence Papier Carbone »
- `04-passage-urgences-gbl.pdf` : Océan (Prénom), 1/1 — reste « Océan »
- `04-passage-urgences-gbl.pdf` : TREMBLAY (Nom de famille), 1/1 — reste « TREMBLAY »
- `05-tabacologie-grossesse.pdf` : 9 avril 1996 (Date de naissance), 1/1 — reste « avril 1996 »
- `05-tabacologie-grossesse.pdf` : VS/2025/03318 (N° de dossier ou de séjour), 1/1 — reste « VS 2025 03318 »
- `05-tabacologie-grossesse.pdf` : Résidence universitaire Les Hêtres Pourpres, ch. 312 (Adresse), 1/1 — reste « Résidence universitaire Les Hêtres Pourpres ch 312 »
- `05-tabacologie-grossesse.pdf` : Les Ongles de Zerbinette (Autre (employeur)), 1/1 — reste « Les Ongles de Zerbinette »
- `06-rapport-social.docx` : 11/01/1974 (Date de naissance), 1/1 — reste « 11 01 1974 »
- `06-rapport-social.docx` : Tournon-d'Agenais (Commune), 1/1 — reste « Tournon Agenais »
- `06-rapport-social.docx` : 4471902 K (N° de dossier ou de séjour), 1/1 — reste « 4471902 »
- `06-rapport-social.docx` : CCAS, boîte 118 (Adresse), 1/1 — reste « CCAS boîte 118 »
- `06-rapport-social.docx` : Camping des Trois Sources, emplacement 48 (Adresse), 1/1 — reste « Camping des Trois Sources emplacement 48 »
- `06-rapport-social.docx` : Trafic blanc GX-000-ZZ (Surnom ou plaque), 1/1 — reste « Trafic GX 000 ZZ »
- `06-rapport-social.docx` : Pruneaux Lamothe-Serres (Autre (employeur)), 1/1 — reste « Pruneaux Lamothe Serres »
- `06-rapport-social.docx` : Relais du Pont-Vieux (Autre (employeur)), 1/1 — reste « Relais du Pont Vieux »
- `06-rapport-social.docx` : Libos (Commune), 1/1 — reste « Libos »
- `06-rapport-social.docx` : atelier Les Potagers du Moulin-Brûlé (Association), 1/1 — reste « atelier Les Potagers du Moulin Brûlé »
- `06-rapport-social.docx` : Penne (Commune), 1/1 — reste « Penne »
- `06-rapport-social.docx` : garage du Cabri Bleu (Autre (employeur)), 1/1 — reste « garage du Cabri Bleu »
- `06-rapport-social.docx` : Boule dorée des Trois Sources (Association), 1/1 — reste « Boule dorée des Trois Sources »
- `07-transmissions-caarud.txt` : sous l'auvent du Lavomatic rue du Vieux-Pressoir (Adresse), 1/1 — reste « sous auvent du Lavomatic rue du Vieux Pressoir »
- `07-transmissions-caarud.txt` : Les Veilleurs du Faubourg (Association), 1/1 — reste « Les Veilleurs du Faubourg »
- `07-transmissions-caarud.txt` : Montluçon (Commune), 1/1 — reste « Montluçon »
- `07-transmissions-caarud.txt` : 05.06.1993 (Date de naissance), 1/1 — reste « 05 06 1993 »
- `07-transmissions-caarud.txt` : La Grange-aux-Loups, route de Chamblet km 4 (Adresse), 1/1 — reste « La Grange aux Loups route de Chamblet km »
- `07-transmissions-caarud.txt` : Couverture Desmoulins et Neveu (Autre (employeur)), 1/1 — reste « Couverture Desmoulins et Neveu »
- `08-bilan-neuropsychologique.pdf` : villa Mon Repos, Le Haut-Mesnil (Adresse), 1/1 — reste « villa Mon Repos Le Haut Mesnil »
- `08-bilan-neuropsychologique.pdf` : collège des Trois-Pommiers (Autre (employeur)), 1/1 — reste « collège des Trois Pommiers »
- `08-bilan-neuropsychologique.pdf` : La Plume et le Bocage (Association), 1/1 — reste « La Plume et le Bocage »
- `09-courriels-medecin-traitant.txt` : 19/08/1986 (Date de naissance), 1/1 — reste « 19 08 1986 »
- `09-courriels-medecin-traitant.txt` : au-dessus de l'ancienne poste, 1 place du Kiosque (Adresse), 1/1 — reste « au dessus de ancienne poste »
- `09-courriels-medecin-traitant.txt` : Grain-d'Or Livraisons (Autre (employeur)), 1/1 — reste « Grain Or Livraisons »
- `09-courriels-medecin-traitant.txt` : 12 ter montée des Olivettes (Adresse), 1/1 — reste « 12 ter montée des Olivettes »
- `09-courriels-medecin-traitant.txt` : GH-0086-19-K (N° de dossier ou de séjour), 1/1 — reste « GH 0086 19 »
- `10-synthese-cjc-adolescente.docx` : 3 mai 2009 (Date de naissance), 1/1 — reste « mai 2009 »
- `10-synthese-cjc-adolescente.docx` : Lot. Les Genêts n° 14, chemin de Fontfroide (Adresse), 1/1 — reste « Lot Les Genêts »
- `10-synthese-cjc-adolescente.docx` : lycée agricole de la Combe-Noire (Autre (employeur)), 1/1 — reste « lycée agricole de la Combe Noire »
- `10-synthese-cjc-adolescente.docx` : Cournon (Commune), 1/1 — reste « Cournon »
- `10-synthese-cjc-adolescente.docx` : Cercle d'épée des Volcans d'Auzon (Association), 1/1 — reste « Cercle épée des Volcans Auzon »

### Masques à tort (règles + modèle local)

- `01-lettre-liaison-elsa.pdf` : boisson (SOIGNANT, propagation) — « itre de vin blanc et 4 pastis, première boisson dès 7 h, tremblements matinau »
- `01-lettre-liaison-elsa.pdf` : Gayet Wernicke (PERSONNE, ner) — « rter le diagnostic d'encéphalopathie de Gayet-Wernicke. Alcoolémie 2,1 g/L. Scanner »
- `01-lettre-liaison-elsa.pdf` : Mallory Weiss (PERSONNE, ner) — « agiennes de grade I, pas de syndrome de Mallory-Weiss. Un avis hépatologique a été »
- `01-lettre-liaison-elsa.pdf` : Korsakoff (PERSONNE, ner) — « s d'argument formel pour un syndrome de Korsakoff, à réévaluer après 6 semaines »
- `03-demande-admission-smra.pdf` : Nom (PATIENT, name) — « emplir par le médecin adresseur Patient Nom de naissance MODESTE Nom d'us »
- `03-demande-admission-smra.pdf` : Nom (PATIENT, propagation) — « esseur Patient Nom de naissance MODESTE Nom d'usage VANDENBUSSCHE Prénom »
- `06-rapport-social.docx` : Noël (PERSONNE, name) — « Penne. Il n'a pas revu sa fille depuis Noël. Santé Trouble de l'usage de »
- `08-bilan-neuropsychologique.pdf` : Korsakoff (PERSONNE, ner) — « mande s'il faut craindre un syndrome de Korsakoff débutant ou une maladie d'Alz »
- `08-bilan-neuropsychologique.pdf` : Verlaine (PERSONNE, ner) — « on cherche ses clefs", dit-elle, citant Verlaine et Marguerite Duras pour mont »
- `08-bilan-neuropsychologique.pdf` : Marguerite Duras (PERSONNE, ner) — « es clefs", dit-elle, citant Verlaine et Marguerite Duras pour montrer que "les vieux s »
- `08-bilan-neuropsychologique.pdf` : Grober (PERSONNE, ner) — « A 23/30 limite BEARNI 15/30 déficitaire Grober et Buschke, rappel libre tota »
- `08-bilan-neuropsychologique.pdf` : Buschke (PERSONNE, ner) — « mite BEARNI 15/30 déficitaire Grober et Buschke, rappel libre total 21/48 déf »
- `08-bilan-neuropsychologique.pdf` : Grober (PERSONNE, ner) — « e, rappel libre total 21/48 déficitaire Grober et Buschke, rappel total 45/4 »
- `08-bilan-neuropsychologique.pdf` : Buschke (PERSONNE, propagation) — « libre total 21/48 déficitaire Grober et Buschke, rappel total 45/48 normal Fi »
- `08-bilan-neuropsychologique.pdf` : Korsakoff (PERSONNE, propagation) — « profil n'est pas celui d'un syndrome de Korsakoff. Il n'évoque pas non plus une »
- `09-courriels-medecin-traitant.txt` : Scheuermann (PERSONNE, ner) — « argument à ce stade pour une maladie de Scheuermann ou un syndrome de la queue de »

### Passages perdus sans être masqués (règles + modèle local)

- `03-demande-admission-smra.pdf` : 11 passages sur 11

## Détecteur d'avant chaque lot de documents

Règles dans leur état juste avant l'arrivée du lot dans le dépôt, donc non corrigées sur lui. Identifiants retirés.

| Lot | Détecteur | Règles seules, avant | Règles + modèle local, avant | Règles seules, aujourd'hui | Règles + modèle local, aujourd'hui |
|---|---|---|---|---|---|
| Trois premiers dossiers courts | `aecfac4` | 104/104 (100,0 %) | 104/104 (100,0 %) | 104/104 (100,0 %) | 104/104 (100,0 %) |
| Onze dossiers courts suivants | `2c123c4` | 223/223 (100,0 %) | 223/223 (100,0 %) | 223/223 (100,0 %) | 223/223 (100,0 %) |
| Six dossiers longs | `0a7d425` | 300/311 (96,4 %) | 303/311 (97,4 %) | 310/311 (99,6 %) | 310/311 (99,6 %) |

### Trois premiers dossiers courts, détecteur `aecfac4` (règles + modèle local)

| Type | Retirés | Occurrences masquées |
|---|---|---|
| Nom de famille | 40/40 (100,0 %) | 106/106 (100,0 %) |
| Prénom | 41/41 (100,0 %) | 110/110 (100,0 %) |
| Date de naissance | 5/5 (100,0 %) | 12/12 (100,0 %) |
| IPP | 3/3 (100,0 %) | 9/9 (100,0 %) |
| NIR | 1/1 (100,0 %) | 1/1 (100,0 %) |
| N° de dossier ou de séjour | 4/4 (100,0 %) | 10/10 (100,0 %) |
| Téléphone | 4/4 (100,0 %) | 4/4 (100,0 %) |
| E-mail | 1/1 (100,0 %) | 1/1 (100,0 %) |
| Adresse | 5/5 (100,0 %) | 12/12 (100,0 %) |

Oublis :

- aucun

### Onze dossiers courts suivants, détecteur `2c123c4` (règles + modèle local)

| Type | Retirés | Occurrences masquées |
|---|---|---|
| Nom de famille | 77/77 (100,0 %) | 334/334 (100,0 %) |
| Prénom | 78/78 (100,0 %) | 309/309 (100,0 %) |
| Date de naissance | 13/13 (100,0 %) | 49/49 (100,0 %) |
| IPP | 11/11 (100,0 %) | 42/42 (100,0 %) |
| NIR | 2/2 (100,0 %) | 2/2 (100,0 %) |
| N° de dossier ou de séjour | 12/12 (100,0 %) | 43/43 (100,0 %) |
| Téléphone | 16/16 (100,0 %) | 16/16 (100,0 %) |
| E-mail | 1/1 (100,0 %) | 1/1 (100,0 %) |
| Adresse | 13/13 (100,0 %) | 29/29 (100,0 %) |

Oublis :

- aucun

### Six dossiers longs, détecteur `0a7d425` (règles + modèle local)

| Type | Retirés | Occurrences masquées |
|---|---|---|
| Nom de famille | 130/130 (100,0 %) | 1371/1371 (100,0 %) |
| Prénom | 122/124 (98,3 %) | 1142/1149 (99,3 %) |
| Date de naissance | 9/9 (100,0 %) | 148/148 (100,0 %) |
| IPP | 6/6 (100,0 %) | 140/140 (100,0 %) |
| N° de dossier ou de séjour | 7/7 (100,0 %) | 141/141 (100,0 %) |
| Téléphone | 12/12 (100,0 %) | 14/14 (100,0 %) |
| E-mail | 3/3 (100,0 %) | 3/3 (100,0 %) |
| Adresse | 14/19 (73,6 %) | 80/87 (91,9 %) |
| Autre (employeur) | 0/1 (0,0 %) | 0/2 (0,0 %) |

Oublis :

- `dossiers-longs/alcool-rechutes/historique.pdf` : résidence Les Tilleuls (Adresse), 2/2 occurrences non masquées — « emménagé le 01/02 dans un T2 à Langon (résidence Les Tilleuls), "c'est petit mais c'est che » ; « nouvelle adresse depuis le 01/02/2020 : résidence Les Tilleuls, appt 12, 33210 LANGON (loyer »
- `dossiers-longs/alcool-rechutes/courrier.pdf` : résidence Les Tilleuls, appt 12 (Adresse), 1/1 occurrences non masquées — « UT Thierry, né le 14/03/1973 Domicile : résidence Les Tilleuls, appt 12, 33210 LANGON Hospitalisé du »
- `dossiers-longs/cocaine-cadre/historique.pdf` : Résidence Les Hortensias (Adresse), 1/1 occurrences non masquées — « agé le 01/03 dans un studio à Mérignac (Résidence Les Hortensias). Voit ses enfants un week-en »
- `dossiers-longs/cocaine-cadre/historique.pdf` : Jean-Claude (Prénom), 1/1 occurrences non masquées — « udrie revient de lui-même sur son père. Jean-Claude, représentant en vins, "toujo »
- `dossiers-longs/cocaine-cadre/historique.pdf` : Médivia (Autre (employeur)), 2/2 occurrences non masquées — « ors d'une soirée d'anciens collègues de Médivia : "deux traces, et puis toute » ; « UDRIE, 45 ans, ancien cadre commercial (Médivia, matériel médical), marié, de »
- `dossiers-longs/cocaine-cadre/urgences.pdf` : Résidence Les Hortensias (Adresse), 1/1 occurrences non masquées — « 6/1979 N° de séjour 23040900214 Adresse Résidence Les Hortensias, appt 23, 33700 MÉRIGNAC Pers »
- `dossiers-longs/polyconso-precarite/historique.pdf` : Les Mouettes (Adresse), 2/2 occurrences non masquées — « uis 2010, appartement en HLM (résidence Les Mouettes). Vit depuis 2017 avec M. Jea » ; « URQUEBIE Sylvette, domiciliée résidence Les Mouettes, appt 23, 9 rue Ferdinand-Fic »
- `dossiers-longs/polyconso-precarite/historique.pdf` : Lyam (Prénom), 6/6 occurrences non masquées — « fin 2022 ; naissance de son petit-fils Lyam le 14/10/2023, qu'elle a pu v » ; « de crack. Elle me montre des photos de Lyam, "il a quatre mois". Prochain » ; « Appel : elle était à l'anniversaire de Lyam (un an) chez sa fille, "j'ai »
