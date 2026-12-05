/* =============================================================================
   params.js — FICHIER CENTRAL DES PARAMÈTRES FISCAUX
   -----------------------------------------------------------------------------
   RÈGLE ABSOLUE : aucun chiffre fiscal ne doit apparaître ailleurs que dans ce
   fichier. Les simulateurs, la page « Paramètres » et les fiches des cours le
   consomment. Mettre à jour la fiscalité = éditer ce seul fichier.

   Chaque entrée porte obligatoirement :
     valeur      la donnée (nombre, tableau de tranches, objet)
     libelle     intitulé lisible
     base        base légale (article + loi)
     doctrine    référence BOFiP quand elle existe (sinon null)
     source      URL vérifiée
     verifieLe   date de la vérification (AAAA-MM-JJ)
     statut      'confirme' | 'divergence' | 'a_verifier'
     note        réserve, divergence de sources, limite d'application

   statut = 'a_verifier'  ->  valeur DOIT rester null. Le site affiche
   « à vérifier » et refuse de calculer avec. Ne jamais combler un trou par une
   valeur plausible.
   ========================================================================== */

export const MILLESIME = {
  annee: 2026,
  anneeRevenus: 2025,
  majLe: "2026-08-05",
  textes: [
    "LOI n° 2026-103 du 19 février 2026 de finances pour 2026",
    "LOI n° 2025-1403 du 30 décembre 2025 de financement de la sécurité sociale pour 2026"
  ]
};

export const P = {

  /* ---------------------------------------------------------------- IR --- */
  ir_bareme: {
    libelle: "Barème progressif de l'impôt sur le revenu (par part)",
    valeur: [
      { jusqua: 11600, taux: 0.00 },
      { jusqua: 29579, taux: 0.11 },
      { jusqua: 84577, taux: 0.30 },
      { jusqua: 181917, taux: 0.41 },
      { jusqua: Infinity, taux: 0.45 }
    ],
    base: "CGI art. 197, I-1 · art. 4 de la LOI n° 2026-103 du 19 février 2026 (indexation + 0,9 %)",
    doctrine: "BOI-IR-LIQ-20-10 § 40 (actualité BOFiP du 7 avril 2026)",
    source: "https://www.service-public.gouv.fr/particuliers/actualites/A18045",
    verifieLe: "2026-08-05",
    statut: "confirme",
    note: "Barème applicable en 2026 aux revenus perçus en 2025. Ne pas confondre année de perception et année d'imposition."
  },

  ir_plafond_qf_demi_part: {
    libelle: "Plafond de l'avantage par demi-part supplémentaire (quotient familial)",
    valeur: 1807,
    unite: "€",
    base: "CGI art. 197, I-2",
    doctrine: "BOI-IR-LIQ-20-20-20 § 70 (version du 07/04/2026)",
    source: "https://bofip.impots.gouv.fr/bofip/2494-PGP.html/identifiant=BOI-IR-LIQ-20-20-20-20260407",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Revenus 2025 (1 791 € pour les revenus 2024). Soit 3 614 € par part entière. BOFiP : « Son montant est fixé à 1 807 € par demi-part supplémentaire à compter de l'imposition des revenus de l'année 2025. » Recoupé avec la brochure pratique IR 2026 d'impots.gouv.fr (« Calcul de l'impôt », plafonnement des effets du quotient familial)."
  },

  ir_plafond_qf_parent_isole: {
    libelle: "Plafond de l'avantage de la part entière du 1er enfant (parent isolé)",
    valeur: 4262,
    unite: "€",
    base: "CGI art. 197, I-2",
    doctrine: "BOI-IR-LIQ-20-20-20 (version du 07/04/2026)",
    source: "https://bofip.impots.gouv.fr/bofip/2494-PGP.html/identifiant=BOI-IR-LIQ-20-20-20-20260407",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Revenus 2025 (4 224 € pour 2024). BOFiP : « Son montant est fixé à 4 262 € à compter de l'imposition des revenus de l'année 2025. » Recoupé avec la brochure pratique IR 2026 d'impots.gouv.fr. Non intégré au simulateur IR (cas « parent isolé » non traité)."
  },

  ir_plafond_qf_veuf_seul: {
    libelle: "Plafond de la demi-part « personne seule ayant élevé un enfant ≥ 5 ans »",
    valeur: 1079,
    unite: "€",
    base: "CGI art. 197, I-2",
    doctrine: "BOI-IR-LIQ-20-20-20 (version du 07/04/2026)",
    source: "https://bofip.impots.gouv.fr/bofip/2494-PGP.html/identifiant=BOI-IR-LIQ-20-20-20-20260407",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Revenus 2025 (1 069 € pour 2024). BOFiP : « fixé à 1 079 € au titre de l'imposition des revenus de l'année 2025 (CGI, art. 197, I-2-al. 3) ». Recoupé avec la brochure pratique IR 2026 d'impots.gouv.fr. Non intégré au simulateur IR."
  },

  ir_parts: {
    libelle: "Nombre de parts de quotient familial (cas généraux)",
    valeur: { celibataire: 1, couple: 2, deuxPremiersEnfants: 0.5, aPartirDuTroisieme: 1 },
    format: "parts",
    base: "CGI art. 194, I",
    doctrine: "BOI-IR-LIQ-10-20-20-10",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033817781",
    verifieLe: "2026-08-05",
    statut: "confirme",
    note: "Chacun des deux premiers enfants ouvre droit à 0,5 part, chaque enfant à partir du troisième à 1 part entière. Cas particuliers non couverts : garde alternée (0,25 part), parent isolé, invalidité, ancien combattant (CGI art. 195)."
  },

  ir_decote: {
    libelle: "Décote sur l'impôt brut",
    valeur: {
      seuilCelibataire: 1982,
      seuilCouple: 3277,
      forfaitCelibataire: 897,
      forfaitCouple: 1483,
      taux: 0.4525
    },
    base: "CGI art. 197, I-4",
    doctrine: "BOI-IR-LIQ-20-20-30 (version du 07/04/2026)",
    source: "https://bofip.impots.gouv.fr/bofip/2495-PGP.html/identifiant=BOI-IR-LIQ-20-20-30-20260407",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Décote = forfait − (45,25 % × impôt brut), applicable si l'impôt brut est inférieur au seuil. Attention : le seuil de déclenchement (1 982 / 3 277 €) n'est PAS le forfait de la formule (897 / 1 483 €). BOFiP : « Pour l'imposition des revenus de 2025, cette décote est accordée aux contribuables dont la cotisation d'impôt brut est inférieure à 1 982 € pour les contribuables célibataires, divorcés ou veufs et à 3 277 € pour les contribuables soumis à imposition commune (soit respectivement 1/45,25 % de 897 € et 1/45,25 % de 1 483 €). » Recoupé avec la brochure pratique IR 2026 d'impots.gouv.fr."
  },

  /* ------------------------------------------- Prélèvements sociaux / PFU --- */
  ps_taux_standard: {
    libelle: "Prélèvements sociaux sur les revenus du capital — taux standard",
    valeur: 0.186,
    detail: { csg: 0.106, crds: 0.005, solidarite: 0.075 },
    base: "CSS art. L. 136-8, I-2° (CSG 10,6 %, portée par l'art. 12 de la LOI n° 2025-1403 du 30 décembre 2025) · ordonnance n° 96-50 du 24 janvier 1996, art. 19 (CRDS) · CGI art. 235 ter, III (prélèvement de solidarité)",
    doctrine: "Pas de commentaire BOFiP dédié (série BOI-RPPM-PSOC toujours « rédaction en cours ») · BOI-RSA-ES-20-20-20 (version du 21/05/2026) mentionne la hausse sans la chiffrer · BOI-RPPM-RCM-40-50-30 (version du 26/10/2026) applique 18,6 % dans ses exemples",
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Service-public F2329 (vérifié le 30 juin 2026), cas général : CSG 10,6 %, CRDS 0,5 %, prélèvement de solidarité 7,5 %, total 18,6 %. Revenus de placements : 18,6 % pour les revenus de 2026, 17,2 % pour ceux de 2025 ; revenus du patrimoine (cas général) : 18,6 %. Taux de 17,2 % de 2018 à 2025. État du BOFiP au 5 décembre 2026 : aucun commentaire n'expose encore ce taux de façon générale. BOI-RSA-ES-20-20-20 (21/05/2026) indique seulement que « l'article 12 de la loi n° 2025-1403 du 30 décembre 2025 de financement de la sécurité sociale pour 2026 relève le taux de la CSG sur les revenus du patrimoine » ; BOI-RPPM-RCM-40-50-30 (26/10/2026) applique 18,6 % aux gains de PEA (CSS, art. L. 136-6 et L. 136-7) dans ses exemples ; BOI-IR-BASE-20-20 renvoie toujours au « BOI-RPPM-PSOC (rédaction en cours) ». Texte de l'article 12 non lu sur Légifrance (accès refusé depuis l'environnement de vérification)."
  },

  ps_taux_maintenu: {
    libelle: "Prélèvements sociaux — taux maintenu à 17,2 % (catégories dérogatoires)",
    valeur: 0.172,
    categories: [
      "Assurance-vie et contrat de capitalisation",
      "PEL et CEL (régime post-2018)",
      "PEP",
      "Plus-value professionnelle à long terme",
      "Revenus fonciers de location nue",
      "Plus-values immobilières des particuliers"
    ],
    base: "CSS art. L. 136-8, IV (rétabli par l'art. 12 de la LOI n° 2025-1403) · CSS art. L. 136-6 non modifié pour le foncier nu et les plus-values immobilières",
    doctrine: null,
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329",
    verifieLe: "2026-12-05",
    statut: "divergence",
    note: "Les quatre premières catégories relèvent du IV de L. 136-8 ; le foncier nu et les plus-values immobilières restent à 17,2 % parce que L. 136-6 n'a pas été modifié sur ces points. Service-public F2329 (vérifié le 30 juin 2026) donne 17,2 % (CSG 9,2 % + CRDS 0,5 % + solidarité 7,5 %) pour les revenus fonciers, les plus-values immobilières, l'assurance vie, le PEL, le CEL et le PEP ; service-public F10864 donne aussi 17,2 % sur les plus-values immobilières. NON VÉRIFIÉ sur une source officielle : la plus-value professionnelle à long terme, que F2329 ne mentionne pas. DIVERGENCE : certaines sources secondaires classent à tort le foncier nu et les plus-values immobilières à 18,6 %. Pas de commentaire BOFiP dédié (série BOI-RPPM-PSOC « rédaction en cours »)."
  },

  pfu_part_ir: {
    libelle: "Part « impôt sur le revenu » du prélèvement forfaitaire unique",
    valeur: 0.128,
    base: "CGI art. 200 A, 1-A",
    doctrine: null,
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2613",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Inchangée depuis 2018. Service-public F2613 (vérifié le 15 avril 2026) : « Le prélèvement forfaitaire unique est constitué de l'impôt sur le revenu (12,8 %) et des prélèvements sociaux. »"
  },

  pfu_global: {
    libelle: "PFU (flat tax) global",
    valeur: { standard: 0.314, categoriesMaintenues: 0.30 },
    base: "CGI art. 200 A + CSS art. L. 136-8",
    doctrine: null,
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Service-public F2329 (vérifié le 30 juin 2026) : « l'option du Prélèvement forfaitaire unique (PFU), appelé également flat tax au taux de 31,4 % (ou de 30 %) ». 31,4 % = 12,8 + 18,6 (dividendes, intérêts, plus-values mobilières, crypto…). 30 % = 12,8 + 17,2 pour les catégories restées à 17,2 % de prélèvements sociaux."
  },

  csg_deductible: {
    libelle: "Fraction de CSG déductible du revenu global",
    valeur: 0.068,
    base: "CGI art. 154 quinquies",
    doctrine: null,
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Service-public F2329 (vérifié le 30 juin 2026) : « une part de la CSG versée au taux de 10,6 % (ou de 9,2 %) est déductible de vos revenus. Cette part déductible est de 6,8 %. » Inchangée malgré la hausse de la CSG : les 1,4 point supplémentaires ne sont pas déductibles. Déductible du revenu imposable de l'année suivante, et uniquement lorsque le revenu est soumis au barème progressif (jamais avec le PFU)."
  },

  dividendes_abattement: {
    libelle: "Abattement sur les dividendes (option pour le barème progressif)",
    valeur: 0.40,
    base: "CGI art. 158, 3-2°",
    doctrine: null,
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2613",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Service-public F2613 (vérifié le 15 avril 2026) range l'« Abattement de 40 % sur les dividendes » parmi les avantages ouverts par l'option pour le barème et perdus avec le PFU. N'existe QUE sur option globale pour le barème (case 2OP). Aucun abattement avec le PFU."
  },

  /* ----------------------------------------------- Plus-values immobilières --- */
  pvimmo_taux_ir: {
    libelle: "Taux d'imposition de la plus-value immobilière (impôt sur le revenu)",
    valeur: 0.19,
    base: "CGI art. 200 B",
    doctrine: "BOI-RFPI-PVI",
    source: "https://www.service-public.gouv.fr/particuliers/vosdroits/F10864",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Prélèvement libératoire, non soumis au barème. Total avec PS : 36,2 % (19 % + 17,2 %). Service-public F10864 (vérifié le 15 avril 2026) : « La plus-value immobilière, après déduction du ou des abattements, est imposée à l'impôt sur le revenu au taux de 19 % » ; prélèvements sociaux « au taux de 17,2 % »."
  },

  pvimmo_abattement_ir: {
    libelle: "Abattement pour durée de détention — impôt sur le revenu",
    valeur: { debutAnnee: 6, tauxCourant: 0.06, anneeFinale: 22, tauxFinal: 0.04, exonerationA: 22 },
    base: "CGI art. 150 VC, I",
    doctrine: "BOI-RFPI-PVI-20-20 (version du 18/07/2023)",
    source: "https://bofip.impots.gouv.fr/bofip/292-PGP.html/identifiant=BOI-RFPI-PVI-20-20-20230718",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "BOFiP : « 6 % pour chaque année de détention au-delà de la cinquième et jusqu'à la vingt-et-unième ; 4 % au terme de la vingt-deuxième année de détention » ; exonération « au-delà d'un délai de détention de vingt-deux ans ». Recoupé avec service-public F10864 (tableau des taux d'abattement). 6 % par an de la 6e à la 21e année, 4 % la 22e année, exonération totale au-delà de 22 ans. La réforme dite « des 17 ans » n'a pas été adoptée dans la LF 2026."
  },

  pvimmo_abattement_ps: {
    libelle: "Abattement pour durée de détention — prélèvements sociaux",
    valeur: {
      debutAnnee: 6, tauxCourant: 0.0165, anneeIntermediaire: 22, tauxIntermediaire: 0.016,
      tauxFinal: 0.09, exonerationA: 30
    },
    base: "CGI art. 150 VC, I",
    doctrine: "BOI-RFPI-PVI-20-20 (version du 18/07/2023)",
    source: "https://bofip.impots.gouv.fr/bofip/292-PGP.html/identifiant=BOI-RFPI-PVI-20-20-20230718",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "BOFiP : « 1,65 % pour chaque année de détention au-delà de la cinquième et jusqu'à la vingt-et-unième ; 1,60 % pour la vingt-deuxième année de détention ; 9 % pour chaque année au-delà de la vingt-deuxième » ; exonération « au-delà d'un délai de détention de trente ans ». Recoupé avec service-public F10864. 1,65 % par an de la 6e à la 21e année, 1,60 % la 22e année, 9 % par an de la 23e à la 30e année, exonération totale au-delà de 30 ans."
  },

  pvimmo_forfait_frais_acquisition: {
    libelle: "Forfait de frais d'acquisition majorant le prix d'achat",
    valeur: 0.075,
    base: "CGI art. 150 VB, II-3°",
    doctrine: "BOI-RFPI-PVI-20-10-20-20",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051202577",
    verifieLe: "2026-08-05",
    statut: "confirme",
    note: "Option ouverte pour les acquisitions à titre onéreux d'immeubles. Alternative : frais réels justifiés."
  },

  pvimmo_forfait_travaux: {
    libelle: "Forfait travaux majorant le prix d'achat",
    valeur: 0.15,
    base: "CGI art. 150 VB, II-4°",
    doctrine: "BOI-RFPI-PVI-20-10-20-20",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051202577",
    verifieLe: "2026-08-05",
    statut: "confirme",
    note: "Réservé aux immeubles BÂTIS cédés plus de 5 ans après l'acquisition. Simple faculté ; exclu pour les terrains nus. Non cumulable avec les travaux réels."
  },

  pvimmo_forfait_travaux_duree: {
    libelle: "Forfait travaux : durée de détention minimale",
    valeur: 5, unite: "ans",
    base: "CGI art. 150 VB, II-4°",
    doctrine: "BOI-RFPI-PVI-20-10-20-20",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051202577",
    verifieLe: "2026-08-05",
    statut: "confirme",
    note: "Le forfait travaux n'est ouvert que si l'immeuble bâti est cédé plus de 5 ans après son acquisition (strictement). Condition reprise de l'entrée pvimmo_forfait_travaux, vérifiée à la même date sur la même source, et isolée ici pour que le simulateur ne l'écrive pas en dur."
  },
  pvimmo_surtaxe: {
    libelle: "Taxe sur les plus-values immobilières élevées (> 50 000 €)",
    valeur: null,
    base: "CGI art. 1609 nonies G",
    doctrine: "BOI-RFPI-TPVIE",
    source: "https://www.legifrance.gouv.fr/codes/id/LEGISCTA000026896904/",
    verifieLe: "2026-08-05",
    statut: "a_verifier",
    note: "Barème progressif de 2 % à 6 % avec mécanismes de lissage aux paliers. Le barème complet n'a PAS été relu tranche par tranche : il n'est donc pas intégré au simulateur, qui sous-estime l'impôt dû au-delà de 50 000 € de plus-value nette. Ne s'applique pas aux terrains à bâtir."
  },

  /* ---------------------------------------------------------------- IS --- */
  is_taux_normal: {
    libelle: "Impôt sur les sociétés — taux normal",
    valeur: 0.25,
    base: "CGI art. 219, I",
    doctrine: "BOI-IS-LIQ-10",
    source: "https://entreprendre.service-public.gouv.fr/vosdroits/F23575",
    verifieLe: "2026-08-05",
    statut: "confirme",
    note: "Taux stabilisé à 25 % depuis 2022."
  },

  is_taux_reduit: {
    libelle: "Impôt sur les sociétés — taux réduit PME",
    valeur: { taux: 0.15, plafondBenefice: 42500, caMax: 10000000, detentionPersonnesPhysiques: 0.75 },
    base: "CGI art. 219, I-b",
    doctrine: "BOI-IS-LIQ-20-20",
    source: "https://entreprendre.service-public.gouv.fr/vosdroits/F23575",
    verifieLe: "2026-08-05",
    statut: "confirme",
    note: "Conditions cumulatives : CA HT ≤ 10 M€, capital entièrement libéré, détenu à 75 % au moins par des personnes physiques. Au-delà de 42 500 € de bénéfice : 25 %."
  },

  /* ----------------------------- transmission, épargne, patrimoine --- */
  succession_abattement_enfant: {
    libelle: "Abattement en ligne directe (par parent et par enfant)",
    valeur: 100000, unite: "€",
    base: "CGI art. 779, I", doctrine: null,
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000026292566",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "Abattement individuel : par enfant ET par parent. Rappel fiscal 15 ans (CGI art. 784). Montant de 100 000 € applicable aux successions ouvertes à compter du 17 août 2012 (BOI-ENR-DMTG-10-50-20 § 20, version du 24/05/2023) ; il était de 159 325 € du 1er janvier 2011 au 16 août 2012 et n'a pas changé depuis (historique des abattements de la FAQ « déclaration de don manuel en ligne » d'impots.gouv.fr, mise à jour du 09/10/2026). Aucune règle de gel datée n'a été trouvée dans les sources consultées."
  },
  succession_abattement_handicap: {
    libelle: "Abattement supplémentaire pour héritier handicapé",
    valeur: 159325, unite: "€",
    base: "CGI art. 779, II", doctrine: null,
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000026292566",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "Cumulable avec l'abattement de lien de parenté (enfant handicapé : 100 000 + 159 325 = 259 325 €)."
  },
  succession_bareme_ligne_directe: {
    libelle: "Barème des droits de succession en ligne directe",
    valeur: [
      { jusqua: 8072, taux: 0.05 },
      { jusqua: 12109, taux: 0.10 },
      { jusqua: 15932, taux: 0.15 },
      { jusqua: 552324, taux: 0.20 },
      { jusqua: 902838, taux: 0.30 },
      { jusqua: 1805677, taux: 0.40 },
      { jusqua: Infinity, taux: 0.45 }
    ],
    base: "CGI art. 777, Tableau I", doctrine: "BOI-ENR-DMTG-10-50-30",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000030061736",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "Barème marginal appliqué à la part nette taxable APRÈS abattement. 7 tranches. Tableaux II (époux/PACS) et III (collatéraux/non-parents) non inclus."
  },
  av_abattement_rachat: {
    libelle: "Abattement annuel sur les rachats d'assurance-vie après 8 ans",
    valeur: { celibataire: 4600, couple: 9200 }, unite: "€",
    base: "CGI art. 125-0 A, I-1° quater", doctrine: "BOI-RPPM-RCM-20-10-20-50",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000044989424",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "S'applique sur la seule part de gains du rachat (jamais le capital), contrats > 8 ans. PS 17,2 % maintenus sur l'AV. Réf. service-public F22414."
  },
  av_990i: {
    libelle: "Transmission AV — capitaux décès, primes versées avant 70 ans",
    valeur: { abattementParBeneficiaire: 152500, taux1: 0.20, seuilTaux2: 700000, taux2: 0.3125 },
    unite: "€",
    base: "CGI art. 990 I", doctrine: "BOI-TCAS-AUT-60",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000047288653",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "152 500 € par bénéficiaire (tous contrats du même assuré). Au-delà : 20 % ≤ 700 000 €, 31,25 % au-delà. Vérifié sur le texte Légifrance de l'art. 990 I."
  },
  av_757b: {
    libelle: "Transmission AV — primes versées après 70 ans",
    valeur: { abattementGlobal: 30500 }, unite: "€",
    base: "CGI art. 757 B", doctrine: null,
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000047288569",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "Abattement global 30 500 € réparti entre TOUS les bénéficiaires. Porte sur les seules primes après 70 ans ; intérêts exonérés. Au-delà : barème succession."
  },
  pea_plafond: {
    libelle: "Plafond de versement du PEA",
    valeur: { peaClassique: 150000, cumulAvecPeaPme: 225000, peaJeune: 20000 }, unite: "€",
    base: "CoMoFi art. L. 221-30 (PEA) et L. 221-32-1 (PEA-PME, cumul)", doctrine: null,
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000038591630",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "Versements nets. Cumul PEA + PEA-PME ≤ 225 000 €. PS sur gains de PEA à 18,6 % depuis le 01/01/2026 (LFSS 2026). Plafond du PEA-PME seul fixé à 225 000 € (CoMoFi art. L. 221-32-1) ; le cumul PEA classique + PEA-PME ne peut excéder 225 000 €."
  },
  microfoncier: {
    libelle: "Micro-foncier : plafond de recettes et abattement",
    valeur: { plafondRecettes: 15000, abattement: 0.30 }, unite: "€",
    base: "CGI art. 32", doctrine: "BOI-RFPI-DECLA-10",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000048847610",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "Location NUE. 15 000 € de revenu BRUT foncier, abattement 30 % (relèvement à 50 % non abouti). Distinct du micro-BIC."
  },
  ifi_seuil_bareme: {
    libelle: "Seuil d'assujettissement et barème de l'IFI",
    valeur: {
      seuilAssujettissement: 1300000,
      bareme: [
        { jusqua: 800000, taux: 0.00 },
        { jusqua: 1300000, taux: 0.005 },
        { jusqua: 2570000, taux: 0.007 },
        { jusqua: 5000000, taux: 0.01 },
        { jusqua: 10000000, taux: 0.0125 },
        { jusqua: Infinity, taux: 0.015 }
      ]
    },
    base: "CGI art. 964 (seuil) et art. 977, 1 (barème)", doctrine: "BOI-PAT-IFI-40-10",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000036385041",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "Redevable si patrimoine immo net > 1 300 000 € au 1er janvier, mais barème dès 800 000 €. Inchangé LF 2026. Abattement 30 % RP (art. 973), plafonnement 75 % (art. 979)."
  },
  ifi_decote: {
    libelle: "Décote IFI (lissage de l'entrée dans le barème)",
    valeur: { forfait: 17500, taux: 0.0125, seuilBas: 1300000, seuilHaut: 1400000 },
    base: "CGI art. 977, 2", doctrine: "BOI-PAT-IFI-40-10",
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000036385041",
    verifieLe: "2026-08-16", statut: "confirme",
    note: "Décote = 17 500 € − (1,25 % × P) pour 1 300 000 ≤ P < 1 400 000 €. S'annule à 1 400 000 €."
  },

  /* ------------------------------------------------------- À VÉRIFIER --- */
  /* Ces paramètres sont attendus par le site mais n'ont PAS encore été vérifiés
     dans les conditions du protocole (deux sources concordantes dont une
     officielle, barèmes relus ligne par ligne). Ils restent à null : la page
     Paramètres les affiche comme « à vérifier » et aucun calcul ne les utilise. */
  microbic_meuble: {
    libelle: "Micro-BIC location meublée : plafonds et abattements",
    valeur: null, base: "CGI art. 50-0", doctrine: null, source: null,
    verifieLe: null, statut: "a_verifier",
    note: "Régime modifié à plusieurs reprises depuis 2024 (meublés de tourisme) : distinguer meublé classique, meublé de tourisme classé et non classé."
  },
  /* Régime micro (micro-entreprise). Les cinq entrées ci-dessous ont été
     vérifiées le 2026-12-05 (statut « confirme ») ; elles restent placées ici,
     à côté du commentaire qui fixe leur forme. Le simulateur de choix du statut sait
     déjà les employer : dès qu'une entrée passe à « confirme », le contrôle
     du plafond, la comparaison abattement / charges réelles et le chiffrage
     des cotisations s'affichent sans autre modification du code.
     Formes attendues de `valeur` (clés lues par calculs.js) :
       micro_seuils_ca             { vente, services, bnc }   en € de CA
       micro_abattements           { vente, services, bnc }   en fraction du CA
       micro_taux_cotisations      { vente, services, bnc }   en fraction du CA
       micro_versement_liberatoire { vente, services, bnc }   en fraction du CA
       tva_franchise_seuils        { vente, services, bnc }   en € de CA
     Les trois catégories : vente de marchandises (BIC), prestations de
     services (BIC), activités non commerciales (BNC). Chaque clé porte la
     valeur relevée pour sa catégorie, même si deux catégories partagent le
     même chiffre : le code ne présume d'aucune équivalence.                  */
  micro_seuils_ca: {
    libelle: "Micro-entreprise : plafonds de chiffre d'affaires",
    valeur: { vente: 203100, services: 83600, bnc: 83600 },
    unite: "€",
    base: "CGI art. 50-0, 1 (micro-BIC) et art. 102 ter, 1 (micro-BNC) — articles cités par le BOFiP et service-public ; texte Légifrance non consulté (accès refusé depuis l'environnement de vérification)",
    doctrine: "BOI-BAREME-000044 (version du 19/08/2026), I-A, I-C et III",
    source: "https://entreprendre.service-public.gouv.fr/vosdroits/F32353",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Seuils applicables pour les années 2026 à 2028 (BOFiP), appréciés sur le chiffre d'affaires HT de N-1 ou N-2. Vente de marchandises et fourniture de logement : 203 100 € ; prestations de services BIC (y compris location meublée de longue durée) : 83 600 € ; BNC : 83 600 €. Seuils 2025 pour mémoire : 188 700 € et 77 700 €. Meublés de tourisme : seuils propres (83 600 € classés et chambres d'hôtes, 15 000 € non classés), non couverts ici. Activité mixte : CA global ≤ 203 100 € ET CA de services ≤ 83 600 €. Sortie du régime : seulement si le seuil est dépassé deux années consécutives (N-1 et N-2) ; le passage au régime réel a lieu le 1er janvier de l'année qui suit la deuxième année de dépassement. Un seul dépassement n'entraîne pas la sortie. Seuil proratisé l'année de création. Recoupé avec BOFiP BOI-BAREME-000044 (https://bofip.impots.gouv.fr/bofip/14069-PGP.html/identifiant=BOI-BAREME-000044-20260819), service-public F37353 et autoentrepreneur.urssaf.fr (« L'essentiel du statut »)."
  },
  micro_abattements: {
    libelle: "Micro-entreprise : abattements forfaitaires pour frais",
    valeur: { vente: 0.71, services: 0.50, bnc: 0.34 },
    base: "CGI art. 50-0, 1 (micro-BIC, abattements prévus pour les revenus perçus à compter du 1er janvier 2025) et art. 102 ter, 1, premier alinéa (micro-BNC) — articles cités par le BOFiP ; texte Légifrance non consulté",
    doctrine: "BOI-BIC-DECLA-20 § 10 (version du 19/08/2026) · BOI-BNC-DECLA-20-20 (version du 19/08/2026)",
    source: "https://entreprendre.service-public.gouv.fr/vosdroits/F23267",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Taux appliqués au chiffre d'affaires HT (ou aux recettes) : 71 % vente de marchandises et fourniture de logement (hors location meublée) ; 50 % autres activités BIC, dont les prestations de services ; 34 % BNC. Minimum d'abattement : 305 € (porté à 610 € en cas d'activité mixte, selon service-public F23267). LIMITE : le simulateur applique le taux sans ce minimum, ce qui n'a d'effet que pour de très petits chiffres d'affaires. Meublés de tourisme : taux propres (50 % classés et chambres d'hôtes, 30 % non classés pour les revenus 2025), non couverts ici. Recoupé avec BOFiP BOI-BIC-DECLA-20 (https://bofip.impots.gouv.fr/bofip/1884-PGP.html) et BOI-BNC-DECLA-20-20 (https://bofip.impots.gouv.fr/bofip/4802-PGP.html)."
  },
  micro_taux_cotisations: {
    libelle: "Micro-entreprise : taux global de cotisations sociales",
    valeur: { vente: 0.123, services: 0.212, bnc: 0.256 },
    base: "CSS art. L. 613-7 à L. 613-10 et art. D. 613-4 — articles cités par service-public et l'Urssaf ; texte Légifrance non consulté (accès refusé depuis l'environnement de vérification)",
    doctrine: null,
    source: "https://entreprendre.service-public.gouv.fr/vosdroits/F37353",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Taux 2026 appliqués au chiffre d'affaires encaissé : 12,3 % vente de marchandises et fourniture de logement ; 21,2 % prestations de services BIC (y compris location meublée d'habitation et chambres d'hôtes) ; 25,6 % BNC des professions libérales non réglementées affiliées au régime général (SSI), en vigueur depuis le 1er janvier 2026 (24,6 % en 2025). CIPAV : taux différent, 23,2 % depuis le 1er juillet 2024 — non retenu ici. Meublés de tourisme classés : 6 %. Aucun changement de ces taux en cours d'année 2026 relevé dans les sources lues. ATTENTION : une actualité Urssaf du 10 juillet 2024 annonçait 26,1 % au 1er janvier 2026 pour les BNC ; elle est contredite par les publications Urssaf de 2026 (actualité mise à jour le 30 janvier 2026, avis d'incident du 10 février 2026 : « est passé de 24,6 % à 25,6 % ») et par service-public F36232 et F37353. Hors contribution à la formation professionnelle, hors ACRE (dont les taux réduits changent au 1er juillet 2026, non vérifiés ici) et hors DROM. Recoupé avec https://www.urssaf.fr/accueil/actualites/taux-cotisations-autoentrepeneur.html et autoentrepreneur.urssaf.fr (« L'essentiel du statut »)."
  },
  micro_versement_liberatoire: {
    libelle: "Micro-entreprise : versement libératoire de l'impôt sur le revenu",
    valeur: { vente: 0.01, services: 0.017, bnc: 0.022 },
    base: "CGI art. 151-0 — article cité par le BOFiP et service-public ; texte Légifrance non consulté",
    doctrine: "BOI-BIC-DECLA-10-40-20 § 80 (taux) et BOI-BIC-DECLA-10-40-10 (conditions), versions du 01/06/2018 toujours en vigueur",
    source: "https://entreprendre.service-public.gouv.fr/vosdroits/F23267",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Taux appliqués au chiffre d'affaires HT : 1 % vente de marchandises et fourniture de logement ; 1,7 % prestations de services BIC ; 2,2 % BNC. S'ajoutent aux cotisations sociales. Condition : le revenu fiscal de référence du foyer de l'avant-dernière année (N-2) doit être inférieur ou égal, par part de quotient familial, à la limite supérieure de la deuxième tranche du barème de l'impôt sur le revenu de l'année précédant celle de l'option (BOI-BIC-DECLA-10-40-10). Service-public F23267 chiffre ce seuil à 29 579 € pour une personne seule, dans le cadre d'une option déposée avant le 30 septembre 2026 pour une application aux revenus perçus à compter du 1er janvier 2027 ; ce montant correspond à la borne de la deuxième tranche du barème en vigueur en 2026 (voir ir_bareme). Le seuil applicable aux options prenant effet en 2026 n'a pas été vérifié. Recoupé avec BOFiP (https://bofip.impots.gouv.fr/bofip/4789-PGP.html) et autoentrepreneur.urssaf.fr (« L'essentiel du statut »)."
  },
  tva_franchise_seuils: {
    libelle: "Franchise en base de TVA : seuils de chiffre d'affaires",
    valeur: { vente: 85000, services: 37500, bnc: 37500 },
    unite: "€",
    base: "CGI art. 293 B, I (tableau) et art. 293 D — articles cités par le BOFiP ; texte Légifrance non consulté · LOI n° 2023-1322 du 29 décembre 2023 (art. 82) · LOI n° 2025-1044 du 3 novembre 2025 (art. 1), selon l'actualité BOFiP du 01/07/2026",
    doctrine: "BOI-TVA-DECLA-40-10-10 (version du 01/07/2026)",
    source: "https://bofip.impots.gouv.fr/bofip/849-PGP.html",
    verifieLe: "2026-12-05",
    statut: "confirme",
    note: "Seuils de base, appréciés sur le CA HT de l'année civile précédente : 85 000 € pour les livraisons de biens, ventes à consommer sur place et hébergement ; 37 500 € pour les autres prestations de services. Clé bnc : le BOFiP précise que « le caractère commercial ou non commercial des opérations réalisées est sans incidence » — des prestations BNC relèvent donc du seuil de 37 500 € (service-public F21746 donne aussi 37 500 € pour les activités libérales, sauf avocat). Seuils majorés : 93 500 € et 41 250 € ; leur dépassement en cours d'année fait perdre la franchise dès le jour du dépassement ; un CA compris entre le seuil de base et le seuil majoré la fait perdre au 1er janvier suivant. Seuils particuliers non couverts : avocats (50 000 € / 55 000 € pour les activités réglementées) et auteurs-artistes (50 000 € / 55 000 €), 35 000 € / 38 500 € pour leurs autres activités. Réforme : la LF 2025 prévoyait un seuil unique de 25 000 € ; service-public indique que cette proposition « a été abandonnée » et que les seuils 2026 « restent inchangés » ; le BOFiP a intégré au 01/07/2026 la loi n° 2025-1044 du 3 novembre 2025. Recoupé avec service-public F21746 (https://entreprendre.service-public.gouv.fr/vosdroits/F21746) et autoentrepreneur.urssaf.fr."
  },

  /* Rémunération du dirigeant et aides à la création. Lues par calculs.js
     (eurlIS, acre, chomage). Formes attendues de `valeur` :

     eurl_is_gerant : {
       seuilDividendesFraction: fraction,   // part de (capital + primes + comptes
                                            // courants) au-delà de laquelle les
                                            // dividendes du gérant majoritaire
                                            // supportent les cotisations sociales
       psSurPartSoumise: true | false,      // la part soumise aux cotisations
                                            // supporte-t-elle AUSSI les prélèvements
                                            // sociaux du patrimoine ?
       deductionFraisProRemuneration: true | false  // la rémunération du gérant
                                            // ouvre-t-elle la déduction forfaitaire
                                            // pour frais professionnels ?
     }
     acre : {
       micro: { facteurTaux: fraction },    // taux de cotisation micro pendant
                                            // l'ACRE = taux normal × facteurTaux
       nonMicro: {                          // facultatif : absent = non chiffré
         partMax: fraction,                 // part exonérée maximale des cotisations visées
         exonerationTotaleJusquaPass: n,    // exonération maximale jusqu'à n PASS
         exonerationNulleAPass: n,          // dégressive, nulle à partir de n PASS
         lignesTns: ["libellé", …],         // lignes de tns_cotisations concernées
         lignesSalarie: ["libellé", …]      // lignes de assimile_salarie_cotisations
       }
     }
     are_cumul : {
       tauxDeduction: fraction,             // ARE du mois = ARE − taux × revenu retenu
       plafondPartDroits: fraction | absent,// total versé en cumul ≤ fraction × droits restants
       plafondSalaireAnterieur: true | false, // ARE + revenu ≤ salaire mensuel brut antérieur
       revenuRetenu: {                      // revenu retenu, selon le cas ; une clé absente
                                            // = cas non chiffré
         micro: "ca" | "caAbattu",          // chiffre d'affaires, ou après abattement
         independant: "resultat",           // résultat fiscal de l'indépendant au réel
         salaire: "brut" | "net",           // rémunération du dirigeant assimilé salarié
         gerant: "nette" | "avantCotisations", // rémunération du gérant majoritaire
         dividendes: true | false | "partSoumise" // tous, aucun, ou seulement la fraction
                                            // soumise aux cotisations des indépendants
       }
     }
     arce : { part: fraction, retenue: fraction, versements: n }
                                            // capital = part × droits restants × (1 − retenue) */
  eurl_is_gerant: {
    libelle: "EURL ou SARL à l'IS : dividendes et rémunération du gérant majoritaire",
    valeur: { seuilDividendesFraction: 0.10, psSurPartSoumise: false, deductionFraisProRemuneration: true },
    base: "CSS art. L. 136-6 étendu par la loi n° 2012-1404 du 17 décembre 2012 (art. 11), selon le BOFiP · CGI art. 62 et art. 83, 3° (déduction pour frais) — articles cités par le BOFiP ; textes Légifrance non consultés (accès refusé depuis l'environnement de vérification)",
    doctrine: "BOI-RPPM-PVBMI-40-30-30-20 (version du 05/10/2016) · BOI-RSA-GER-20 § 10 (version du 12/09/2012)",
    source: "https://bofip.impots.gouv.fr/bofip/3785-PGP.html/identifiant=BOI-RPPM-PVBMI-40-30-30-20-20161005",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "Seuil : le BOFiP réintègre dans l'assiette des cotisations et contributions sur les revenus d'activité « la fraction des revenus distribués et des intérêts de compte courant d'associés payés aux intéressés qui excède 10 % du capital social, des primes d'émission et des sommes versées en compte courant détenus en toute propriété ou en usufruit par le travailleur non salarié non agricole, son conjoint ou le partenaire auquel il est lié par un pacte civil de solidarité ou leurs enfants mineurs non émancipés ». Recoupé avec la brochure pratique IR 2026 d'impots.gouv (revenus distribués « pour leur fraction qui excède 10 % du capital social, des primes d'émission et des sommes versées en compte courant », https://www.impots.gouv.fr/www2/fichiers/documentation/brochure/ir_2026/pdf_som/08-RCM_121a136.pdf). Service-public F36065 (vérifié le 26 avril 2024) ne cite que « 10 % du capital social », sans les primes ni les comptes courants : formulation simplifiée, le texte du BOFiP est retenu. Le simulateur n'applique pas le seuil aux intérêts de comptes courants ni aux titres du conjoint et des enfants. Prélèvements sociaux : BOFiP, « cette fraction des revenus distribués et des intérêts n'est pas comprise dans l'assiette des prélèvements sociaux dus au titre des revenus du patrimoine ou des produits de placement » ; brochure IR 2026 : ces revenus « sont exclus de la base soumise aux prélèvements sociaux et n'ouvrent pas droit à CSG déductible ». Frais professionnels : BOI-RSA-GER-20 § 10, la rémunération des gérants de l'article 62 est déterminée « après déduction des cotisations et primes mentionnées à l'article 154 bis, selon les règles prévues en matière de traitements et salaires », ce qui permet « soit [de pratiquer] la déduction forfaitaire de 10 %, soit [de justifier] de leurs frais réels » ; service-public F36065 confirme que cette rémunération est imposable « dans la catégorie des traitements et salaires »."
  },
  acre: {
    libelle: "ACRE : exonération partielle de cotisations en début d'activité",
    valeur: {
      micro: { facteurTaux: 0.75, arrondiSuperieur: 0.001, plafondRevenuPass: 1 },
      nonMicro: {
        partMax: 0.25, exonerationTotaleJusquaPass: 0.75, exonerationNulleAPass: 1,
        lignesTns: ["Maladie-maternité", "Maladie-maternité au-delà de 3 PASS", "Indemnités journalières",
                    "Retraite de base", "Invalidité-décès", "Allocations familiales"],
        lignesSalarie: ["Maladie, maternité, invalidité, décès (employeur)",
                        "Vieillesse plafonnée (employeur)", "Vieillesse déplafonnée (employeur)",
                        "Allocations familiales (employeur)",
                        "Vieillesse plafonnée (salarié)", "Vieillesse déplafonnée (salarié)"]
      }
    },
    base: "CSS art. L. 131-6-4 · art. D. 131-6-1 (modifié par le décret n° 2026-69 du 6 février 2026, art. 1, en vigueur depuis le 1er janvier 2026) · art. D. 131-6-3 (modifié par le même décret, art. 2, en vigueur depuis le 1er juillet 2026) · loi n° 2025-1403 du 30 décembre 2025 (art. 23), citée par service-public",
    doctrine: null,
    source: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053451315",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "CINQUIÈME PASSE (5 décembre 2026) — LIGNES DU PRÉSIDENT DE SAS (lignesSalarie) : maladie-maternité-invalidité-décès (employeur, 13 %), vieillesse plafonnée et déplafonnée (parts patronale et salariale ; l'art. D. 242-4 fixe un taux unique « des assurances vieillesse et veuvage », d'où l'inclusion du veuvage) et allocations familiales (employeur). Texte : art. D. 131-6-1 cité ci-après (« maladie, maternité, veuvage, vieillesse de base, invalidité et décès et d'allocations familiales »). Concorde avec l'URSSAF, « L'Acre : l'aide pour les créateurs et repreneurs » (mise à jour le 27 octobre 2026, https://www.urssaf.fr/accueil/exoneration-acre-createur.html), « Créateurs assimilés salariés » : « L'exonération porte sur les cotisations salariales et patronales suivantes : assurance maladie, maternité, invalidité, décès ; allocations familiales ; assurance vieillesse de base. Les autres cotisations et contributions restent dues : CSG-CRDS ; accidents du travail ; retraite complémentaire ; fonds national d'aide au logement (Fnal) ; formation professionnelle continue ; versement mobilité ; contribution solidarité autonomie ; cotisation prévoyance des cadres. » Même page : exonération « égale au quart du montant total des cotisations » si les revenus sont « inférieurs ou égaux à 36 045 € », dégressive jusqu'à 48 060 €. Pour le président, R est la rémunération brute (assiette des cotisations) : le moteur compare le salaire brut au PASS. Cas recalculé à la main : brut 30 000 € → 25 % × (3 900 + 2 565 + 633 + 1 575 + 2 070 + 120) = 2 715,75 € ; brut 40 000 € → E au seuil = 36,21 % × 36 045 = 13 051,89 € ; 0,25 × 13 051,89 × (48 060 − 40 000) / 12 015 = 2 188,89 € ; identiques au moteur. REVENU R DE L'INDÉPENDANT NON MICRO — toujours non tranché par une source officielle : la page URSSAF ci-dessus parle seulement de « vos revenus annuels » ; le BOSS (boss.gouv.fr) reste injoignable depuis l'environnement (connexion coupée) ; aucune instruction DSS accompagnant le décret n° 2026-69 n'a été trouvée ; seuls des sites de cabinets, non retenus, affirment que le seuil s'apprécie sur le « bénéfice ». Le moteur compare toujours le résultat fiscal au PASS (hypothèse non confirmée). Historique : QUATRIÈME PASSE (5 décembre 2026) — textes lus sur Légifrance. HORS MICRO — art. D. 131-6-1 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053451315, en vigueur depuis le 1er janvier 2026) : « Lorsque le revenu ou la rémunération est inférieur ou égal aux trois quarts de la valeur du plafond mentionné à l'article L. 241-3, l'exonération […] correspond au quart du montant total des cotisations dues aux régimes d'assurance maladie, maternité, veuvage, vieillesse de base, invalidité et décès et d'allocations familiales » ; entre les trois quarts et le plafond : « Montant de l'exonération = 0,25 E/0,25 PSS×(PSS−R) », où « E est le montant total des cotisations […] dues pour un revenu ou une rémunération égal aux trois quarts de la valeur du plafond », PSS la valeur annuelle du plafond au 1er janvier et « R est le revenu ou la rémunération de la personne bénéficiant de l'exonération » ; durée de douze mois. D'où partMax 0,25, exonerationTotaleJusquaPass 0,75 et exonerationNulleAPass 1. Recoupé avec l'URSSAF (« Taux de cotisations - Artisan, commerçant et profession libérale non réglementée », mis à jour le 27 février 2026 : « Exonération égale au quart du montant des cotisations maladie/maternité, indemnités journalières, allocations familiales, retraite de base et invalidité-décès » jusqu'à 36 045 €, « Exonération dégressive » jusqu'à 48 060 €, « Pas d'exonération » au-delà) et service-public F11677 (vérifié le 1er juillet 2026). LIGNES CONCERNÉES (lignesTns) : celles de tns_cotisations qui relèvent de la maladie, de la maternité, de la vieillesse de base, de l'invalidité-décès et des allocations familiales — maladie-maternité (deux lignes, en deçà et au-delà de 3 PASS), indemnités journalières (cotisation maladie de l'art. L. 621-2, citée à part par l'URSSAF), retraite de base, invalidité-décès, allocations familiales. Ne sont pas concernées : retraite complémentaire, CSG-CRDS, contribution à la formation professionnelle. Le veuvage n'existe pas comme ligne distincte chez l'indépendant. lignesSalarie reste absent : assimile_salarie_cotisations n'est pas chiffré. LIMITE — R n'est pas défini plus avant par le texte (revenu au sens de l'art. L. 131-6, c'est-à-dire assiette après abattement de 26 %, ou revenu avant abattement) : le moteur compare au PASS le résultat fiscal de l'indépendant et calcule E pour un bénéfice de 0,75 PASS avant abattement ; ce choix n'est confirmé par aucune source lue. MICRO — art. D. 131-6-3 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000053451326, en vigueur depuis le 1er juillet 2026, pour les créations et reprises à compter de cette date) : le taux correspond, « après arrondi au dixième de pourcent supérieur, à une fraction égale à 75 % des taux prévus par l'article D. 613-4 » ; « L'exonération prévue au I est calculée sur le chiffre d'affaires ou les recettes dans la limite des chiffres d'affaires ou de recettes qui, compte tenu des taux d'abattement mentionnés aux articles 50-0 et 102 ter du code général des impôts, correspondent à un revenu qui est égal à la valeur du plafond mentionné à l'article L. 241-3 » — d'où arrondiSuperieur 0,001 et plafondRevenuPass 1. Arrondi recoupé avec autoentrepreneur.urssaf.fr (« L'essentiel du statut », table des taux pour les débuts d'activité à compter du 1er juillet 2026 : 9,3 % vente, 15,9 % services BIC, 19,2 % BNC) : 12,3 × 0,75 = 9,225, arrondi à 9,3 ; 21,2 × 0,75 = 15,9 ; 25,6 × 0,75 = 19,2 ; service-public F11677 donne aussi 15,9 % au lieu de 21,2 %. RÉSERVE : la limite de chiffre d'affaires (plafondRevenuPass) ne repose que sur le texte de l'art. D. 131-6-3 ; aucune publication de l'URSSAF ou de service-public la mentionnant n'a été trouvée. Pour mémoire, régime antérieur — micro-entreprises créées avant le 1er juillet 2026 : exonération de 50 % (taux de 6,2 %, 10,6 % et 12,8 % selon l'URSSAF) ; autres créateurs avant le 1er janvier 2026 : régime antérieur non chiffré. Historique des passes précédentes, conservé ci-après. Chiffré pour les seuls micro-entrepreneurs :taux égal à 75 % du taux normal pour une création à compter du 1er juillet 2026 (F11677 et A18795, concordants). Hors micro, non chiffré (clé nonMicro absente) : la formule de dégressivité et le revenu comparé au PASS n'ont pas pu être vérifiés, et les barèmes concernés ne sont pas encore au registre. Service-public F11677 (vérifié le 1er juillet 2026) : pour un revenu professionnel « inférieur ou égal à 75 % du plafond annuel de la Sécurité sociale (PASS), c'est-à-dire inférieur ou égal à 36 045 €, le montant de l'exonération est fixé à 25 % de ces cotisations » ; entre 75 % et 100 % du PASS, « l'exonération est dégressive » ; à partir du PASS, elle « n'est pas applicable ». L'exonération maximale est donc de 25 % des cotisations concernées, et non leur totalité : la forme { exonerationTotaleJusquaPass, exonerationNulleAPass } ne porte pas ce taux maximal. La formule exacte de la dégressivité (D. 131-6-1) n'a pas pu être lue. Cotisations concernées : « assurance maladie, maternité, retraite de base, invalidité-décès et allocations familiales », pendant 12 mois. Le revenu comparé au PASS est « le revenu pris en compte lors de la déclaration des revenus réels » : on ne sait pas s'il s'entend avant ou après l'abattement de 26 % (non vérifié). Micro-entrepreneurs : taux égal à « 75 % du taux normal », soit une exonération de 25 %, jusqu'à la fin du 3e trimestre civil suivant le début d'activité ; service-public A18795 (11 février 2026) précise que l'exonération « passe de 50 à 25 % pour les micro-entreprises créées ou reprises à compter du 1er juillet 2026 », et à compter du 1er janvier 2026 pour les autres créateurs. Une création en décembre 2026 relève donc du nouveau régime. Demande à déposer dans les 60 jours ; pas d'ACRE si elle a été obtenue au cours des 3 années précédentes. Les lignes concernées ne peuvent de toute façon pas être désignées tant que tns_cotisations et assimile_salarie_cotisations ne sont pas chiffrés. Revérifié le 5 décembre 2026 sur urssaf.fr, « Taux de cotisations - Artisan, commerçant et profession libérale non réglementée » (mis à jour le 27 février 2026, https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/taux-cotisations-ac-plnr.html) : « Revenu inférieur ou égal à 36 045 € (75 % du Pass) » : « Exonération égale au quart du montant des cotisations maladie/maternité, indemnités journalières, allocations familiales, retraite de base et invalidité-décès » ; « Revenu supérieur à 36 045 € et inférieur à 48 060 € » : « Exonération dégressive » ; « Revenu supérieur à 48 060 € (1 Pass) » : « Pas d'exonération ». Concorde avec F11677 ; l'URSSAF ajoute les indemnités journalières à la liste. Ni l'URSSAF ni France Travail ne publient la formule de dégressivité : nonMicro reste absent. Troisième passe (5 décembre 2026) : la formule de l'art. D. 131-6-1 n'a pas pu être lue — Légifrance répond 403 (page anti-robots, y compris depuis un navigateur Chromium) et boss.gouv.fr coupe la connexion TLS ; tns_cotisations et assimile_salarie_cotisations restent non chiffrés, si bien que les libellés de lignes de nonMicro ne pourraient de toute façon pas être désignés."
  },
  are_cumul: {
    libelle: "ARE : cumul de l'allocation avec les revenus d'une activité créée",
    valeur: {
      tauxDeduction: 0.70,
      plafondPartDroits: 0.60,
      plafondSalaireAnterieur: true,
      revenuRetenu: { micro: "caAbattu", independant: "resultat", salaire: "brut", dividendes: "partSoumise" }
    },
    base: "Règlement général annexé à la convention du 15 novembre 2024 relative à l'assurance chômage, art. 30, 31 et 32 bis (texte consolidé publié par l'Unédic) · C. trav. art. L. 5422-3, cité par service-public, non consulté (Légifrance refuse l'accès)",
    doctrine: "Circulaire Unédic n° 2026-06 du 1er septembre 2026, fiche 8, point 1.2 (même texte que la circulaire n° 2025-03 du 1er avril 2025 sur les points cités)",
    source: "https://www.unedic.org/la-reglementation/conventions-d-assurance-chomage/texte-consolide-du-reglement-general-annexe-a-la-convention-du-15-novembre-2024",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "Sixième passe (5 décembre 2026), circulaires Unédic lues : revenuRetenu est chiffré pour la micro-entreprise, l'indépendant au réel, le président de SAS ou de SASU et les dividendes (fraction soumise à cotisations seulement) ; il ne l'est pas pour le gérant majoritaire à l'IS (clé absente, voir plus bas). Source d'application : circulaire Unédic n° 2026-06 du 1er septembre 2026 (PDF https://s3.eusc-de-east-1.amazonaws.eu/unedic-eks-prod-jobs/unedic/circulars/PRE-CIRC-Circulaire_n2026-06_du_1er_septembre_2026.pdf, présenté sur https://www.unedic.org/la-reglementation/circulaires/prescription-circulaire-no-2026-06-du-01-septembre-2026 ; pages citées dans la pagination de la circulaire, « … / 351 »), fiche 8 « Aides à la création ou à la reprise d'entreprise », point 1.2 ; la circulaire n° 2025-03 du 1er avril 2025 (PDF https://s3.eusc-de-east-1.amazonaws.eu/unedic-eks-prod-jobs/unedic/circulars/PRE-CIRC-Circulaire_n_2025-03_du_1er_avril_2025.pdf), fiche 8, p. 212 à 215 / 320, porte le même texte sur les points cités. RÉDUCTION DE 70 % — règlement général, art. 31 : « 70% des rémunérations brutes d'activité exercées au cours d'un mois civil sont soustraites du montant total des allocations journalières qui auraient été versées pour le mois considéré » ; recoupé avec la fiche Unédic « Cumul ARE-Rémunération » (mise à jour le 5 octobre 2026, https://www.unedic.org/la-reglementation/fiches-thematiques/cumul-allocation-salaire : « J = [ARE mensuelle – (rémunérations mensuelles déclarées aux assurances sociales x 0,70)] / allocation journalière »), France Travail (« Montant de votre ARE mensuelle – 70% de vos rémunérations déclarées au titre des assurances sociales », https://www.francetravail.fr/candidat/mes-droits-aux-aides-et-allocati/a-chaque-situation-son-allocatio/quelle-est-ma-situation-professi/je-reprends-une-activite-ou-une/je-cree-je-reprends-une-entrepri.html) et service-public F36613 (vérifié le 29 septembre 2026, « réduit de 70 % des revenus de l'activité »). Circulaire 2026-06, fiche 8, p. 234 : le montant de l'ARE « est réduit de 70 % des rémunérations déclarées au titre des assurances sociales », « selon le même principe que celui applicable en matière de cumul de l'ARE avec les rémunérations issues d'une activité salariée (Fiche 7) ». PLAFOND DE 60 % — art. 32 bis § 2, 3° : versement « dans la limite d'un montant total plafonné à 60 % du reliquat des droits à l'allocation d'aide au retour à l'emploi restant due à la date de mise en œuvre des règles résultant du présent article » ; « Le versement des allocations cesse lorsque le plafond de 60 % du reliquat des droits […] est atteint » ; recoupé avec la fiche Unédic (« tant que 60% du reliquat de droit qui existait à la date de création ou reprise d'entreprise n'est pas consommé »), France Travail et F36613 (« dans la limite de 60 % des droits à l'ARE qu'il vous reste à la date de création ou reprise »). Champ d'application selon France Travail : ARE attribuée « à la suite d'une fin de contrat de travail ou engagement d'une procédure de licenciement intervenu à compter du 1er avril 2025 » — une ARE antérieure n'est pas plafonnée, cas non distingué par le simulateur. Le reste des droits (40 %) peut être repris si l'activité cesse, ou versé à titre exceptionnel par l'instance paritaire en l'absence de tout revenu, dividendes compris : non modélisé. PLAFOND DU SALAIRE ANTÉRIEUR — art. 31 : « le cumul des allocations et des rémunérations ne peut excéder le montant mensuel du salaire de référence », applicable aux non-salariés par l'art. 32 bis, qui aménage les art. 30 à 32 ; recoupé avec la fiche Unédic (le créateur peut cumuler « à condition de ne pas dépasser son salaire mensuel de référence » ; pour les salariés, « Plafond = SJR x 30,42 »), France Travail (« ne pourra pas être supérieur à la moyenne des salaires qui a servi au calcul de votre ARE ») et F36613 (« le salaire mensuel moyen brut qui a servi à calculer le montant de votre ARE »). Le simulateur applique ce plafond au salaire brut mensuel saisi. REVENU RETENU, MICRO — art. 32 bis § 1 : pour le régime micro-social, la rémunération « correspond au chiffre d'affaires auquel est appliqué l'abattement forfaitaire pour frais professionnels mentionné aux articles 50-0, 64 bis et 102 ter du code général des impôts » ; recoupé avec la fiche Unédic (« (CA – abattement pour frais professionnels) x 0,70 » ; 71 %, 50 % ou 34 % « avec un minimum d'abattement de 305 € ») et F36613. LIMITE : le minimum de 305 € n'est pas appliqué (voir micro_abattements). Circulaire 2026-06, fiche 8, p. 238 : « Le nombre de jours indemnisables au cours du mois est calculé sur la base du chiffre d'affaires après abattement pour frais professionnels. » REVENU RETENU, INDÉPENDANT AU RÉEL (EI, EURL à l'IR) — clé independant = \"resultat\", le résultat fiscal (bénéfice BIC ou BNC). Règlement, art. 32 bis § 1 : « les rémunérations prises en compte sont celles qui ont été déclarées au titre des assurances sociales ». Circulaire 2026-06, fiche 8, p. 235 : l'assiette des cotisations des travailleurs indépendants « est constituée des revenus de l'activité indépendante à retenir pour le calcul de l'impôt sur le revenu, avant application des déductions et exonérations mentionnées au code général des impôts » ; « dans les sociétés soumises à l'impôt sur le revenu : les cotisations sociales sont assises sur les bénéfices issus de l'activité » ; p. 237 : « La rémunération du gérant d'EURL ou de l'entrepreneur individuel (artisan, par exemple) est constituée des bénéfices réalisés par l'entreprise […]. L'ensemble de ces bénéfices est soumis à l'impôt sur le revenu, dans la catégorie des BIC (bénéfices industriels et commerciaux) ou BNC (bénéfices non commerciaux) et constitue le revenu professionnel servant d'assiette de calcul des cotisations sociales » ; p. 244, régularisation annuelle sur « les revenus professionnels tels que mentionnés sur la notification définitive de l'URSSAF ou sur l'avis d'imposition », dont « le montant annuel est divisé par le nombre de mois ayant donné lieu au cumul » ; tableau p. 245 : justificatif « Déclaration des revenus (Cerfa 2042 C pro)/avis d'imposition ». Confirmé par France Travail, « Vos obligations de déclaration » (https://chomage-independant.francetravail.fr/vos-obligations-de-declaration, lu le 5 décembre 2026) : le travailleur non salarié dont « le bénéfice de votre entreprise constitue votre revenu » transmet « l'année suivante (en avril/mai) votre déclaration de revenus aux impôts faisant apparaitre BIC BNC ou BA ». RÉSERVE : les deux circulaires décrivent l'assiette sociale comme égale au bénéfice fiscal et ne disent rien de la réforme de l'assiette des indépendants (voir tns_cotisations), qui l'en distingue désormais ; si France Travail retenait l'assiette sociale réformée (par la notification de l'URSSAF, qu'admet aussi la circulaire), le revenu retenu serait plus bas et l'ARE maintenue plus haute que ce que calcule le simulateur. Le simulateur ne réintègre pas les « déductions et exonérations » fiscales, qu'il ne modélise pas. REVENU RETENU, PRÉSIDENT DE SAS OU DE SASU — clé salaire = \"brut\". Règlement, art. 31 (auquel l'art. 32 bis § 1 renvoie : « les modalités de cumul des allocations et des rémunérations prévues aux articles 30 à 32 font l'objet des aménagements ci-dessous ») : « 70% des rémunérations brutes d'activité exercées au cours d'un mois civil sont soustraites ». Circulaire 2026-06, fiche 8, p. 234 : même principe que pour l'activité salariée (fiche 7) ; fiche 7, p. 216 : « le montant total mensuel de l'ARE normalement versé en l'absence de reprise d'activité est réduit de 70 % des rémunérations mensuelles brutes issues de l'activité salariée reprise » et p. 217 : « ARE mensuelle – (rémunération brute de l'activité reprise x 0,70) » ; fiche 8, p. 236 : « Les présidents de SA, SAS, SASU sont affiliés au régime général de la sécurité sociale » ; tableau p. 245 : justificatif « Fiche de paie ». France Travail (même page) demande à l'« assimilé salarié » son « justificatif mensuel de rémunération, votre bulletin de paie ou de rémunération par exemple », sans préciser brut ou net : la règle repose sur le règlement et la circulaire. Le brut retenu est le salaire brut du président, et non le coût total pour la société. GÉRANT MAJORITAIRE DE SARL OU D'EURL À L'IS — NON CHIFFRÉ (clé gerant absente). Circulaire 2026-06, fiche 8, p. 235 : dans les sociétés à l'IS, « les cotisations sociales sont assises sur les rémunérations d'activité perçues par les gérants, ainsi que sur les dividendes excédant un certain montant » ; p. 236 : le gérant majoritaire « doit fournir le procès-verbal fixant sa rémunération » ; tableau p. 245 : « Déclaration des revenus (Cerfa 2042)/avis d'imposition pour le gérant majoritaire ». Aucune source lue ne dit si la rémunération s'entend nette ou avant cotisations. La logique de la circulaire (revenus « à retenir pour le calcul de l'impôt sur le revenu », justifiés par la déclaration de revenus) désigne la rémunération imposable de l'art. 62 du CGI, après les cotisations déductibles et avant la déduction pour frais : ce n'est ni la clé nette (rémunération après toutes les cotisations) ni la clé avantCotisations que lit le moteur. DIVIDENDES — clé dividendes = \"partSoumise\" : seule la fraction des dividendes soumise aux cotisations des indépendants est retenue (part du gérant majoritaire de SARL ou d'EURL à l'IS au-delà du seuil d'eurl_is_gerant) ; les dividendes du président de SAS ou de SASU ne le sont pas. Circulaire 2026-06, fiche 8, p. 235 : « doit également être intégrée dans les rémunérations soumises aux assurances sociales, la part de dividendes perçus par le travailleur indépendant exerçant son activité dans une société assujettie à l'impôt sur les sociétés […] excédant 10 % du capital social et des primes d'émission et des sommes versées en compte courant » ; note 1 : « Cette mesure concerne uniquement l'assiette des cotisations et contributions des assurés affiliés aux régimes des travailleurs indépendants » ; p. 236 : « Cette fraction des dividendes doit, en conséquence, être prise en compte au titre des rémunérations non salariées » ; p. 241 : ces gérants « bénéficient d'un paiement provisoire dans la mesure où le montant de la fraction des dividendes est généralement justifié une fois par an via la déclaration de revenus ». Confirmé par France Travail : « les dividendes soumis à cotisations sociales sont intégrés à votre rémunération pour le calcul de vos versements d'allocation ». Règle : seule la fraction soumise à cotisations du gérant travailleur indépendant est retenue ; les dividendes du président de SAS ou de SASU, assimilé salarié, ne le sont pas. Le moteur lit, pour chaque forme, cette fraction soumise (nulle pour la SAS ou la SASU) : la clé ne nécessite donc pas de booléen unique. Tant que la clé gerant est absente, l'EURL à l'IS reste non chiffrée. Autre source : la page Unédic « Je veux créer mon entreprise » (https://www.unedic.org/l-assurance-chomage-et-vous/demandeur-d-emploi-ou-salarie/mes-droits-en-fonction-de-mon-parcours/je-veux-creer-mon-entreprise-comment-l-assurance-chomage-peut-elle-m-aider-, lue lors d'une passe précédente) demande les revenus « selon le périmètre retenu pour le calcul de l'impôt sur le revenu » et écrit « 70 % de votre revenu mensuel brut est déduit ». Coquille relevée dans la circulaire 2026-06 : l'exemple 1 de la fiche 8 (p. 239) calcule « 964,50 € ÷ 57 € = 16,73 jours, arrondi à 7 jours », puis indique 17 jours ; il étiquette « mars » le calcul du CA de janvier. Arrondi : le règlement arrondit le nombre de jours indemnisables « à l'entier le plus proche » ; le simulateur ne l'arrondit pas (écart de quelques euros par mois). Avance de 80 % ou paiement provisoire de 70 % en cours d'année : non modélisés."
  },
  arce: {
    libelle: "ARCE : versement en capital d'une partie des droits à l'ARE",
    valeur: { part: 0.60, retenue: 0.03, versements: 2 },
    base: "Règlement général annexé à la convention du 15 novembre 2024 relative à l'assurance chômage, art. 35 (part et versements) et art. 19 (participation de 3 %) — texte consolidé publié par l'Unédic · décret n° 2019-797 du 26 juillet 2019 et avenant n° 2 du 10 avril 2026, cités par service-public, non consultés",
    doctrine: null,
    source: "https://www.unedic.org/la-reglementation/fiches-thematiques/aide-la-reprise-ou-la-creation-dentreprise-arce",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "Capital = 60 % × droits restants × (1 − 3 %), versé en deux fois. PART — règlement général, art. 35 : « Le montant de l'aide est égal à 60 % d'un capital correspondant au produit du nombre de jours au titre desquels l'allocation reste due à la date d'attribution de l'aide par le montant de l'allocation journalière servie à cette date » ; « L'aide donne lieu à deux versements égaux », le second « six mois après la date du premier paiement, à condition que l'intéressé justifie de la poursuite de l'activité […] et ne pas être titulaire d'un contrat de travail à durée indéterminée à temps plein ». RETENUE DE 3 % ET SON ASSIETTE — fiche Unédic « Aide à la reprise ou à la création d'entreprise (ARCE) » (mise à jour le 5 octobre 2026) : « L'ARCE est égale à 60% du montant des droits à l'ARE restant dus à la date du début d'activité. Il s'agit du montant de l'ARE après déduction de la participation de 3% au financement des retraites complémentaires » ; exemple : « [(40 € x 518) x 0,60] = 12 432 € », puis « 12 432 € - 373 €* = 12 059 € », avec « *373 € = 12 432 x 3% » — la retenue porte donc sur le capital de 60 %, et non sur les droits restants. Recoupé avec France Travail, guide 2026 « ARE, ARCE, Acre » (https://www.francetravail.fr/actualites/a-laffiche/2026/are-arce-acre-creer-son-entrepri.html) : « Montant : 60 % des droits ARE restants, après déduction de 3 % de participation aux retraites complémentaires » ; « Montant ARCE = 60 % × 18 000 € = 10 800 €, 3 % (participation retraites) = 10 476 € net » ; et France Travail, « Créer son entreprise : comment financer votre projet ? » (https://www.francetravail.fr/candidat/je-creereprends-une-entreprise/les-aides-financieres-creation-d/devenir-entrepreneur-les-aides-1.html) : « 60 % de vos droits restants (moins 3 % pour la retraite complémentaire) » ; même lecture sur service-public F15252 (https://entreprendre.service-public.gouv.fr/vosdroits/F15252, vérifié le 13 août 2026 : « déduction de la participation de 3 % […] sur le montant du capital »). Les quatre sources concordent ; 60 % × 0,97 = 58,2 % des droits restants. Base : l'art. 35 du règlement ne mentionne pas la retenue ; elle procède de la participation de l'art. 19 (« Une participation de 3 % assise sur le salaire journalier de référence […] réduit l'allocation journalière »), dont l'assiette textuelle est le salaire de référence. La règle d'application au capital est celle des fiches Unédic et France Travail ; le plancher de l'art. 19 (la réduction ne peut porter l'allocation en deçà d'un minimum) n'est pas modélisé. Conditions : bénéficier de l'ARE et de l'ACRE ; ARCE et cumul mensuel de l'ARE sont exclusifs (art. 35). Fiscalité : France Travail indique que l'ARCE est imposable dans la catégorie des traitements et salaires — non intégrée au calcul d'impôt du simulateur. Incohérence relevée dans une source : l'exemple de reprise de droits de la fiche Unédic (« deux versements de 3 901,36 € chacun dont la somme correspond à 60% de ses droits restants », pour des droits restants de 17 339,40 € et une ARCE de 10 403,64 €) n'est pas cohérent en lui-même ; il n'est pas repris ici."
  },

  /* Chiffres cités par les simulateurs, pas encore au registre. Formes attendues
     de `valeur` (clés lues par calculs.js et outils.js) :
       pvimmo_surtaxe_seuil         nombre, en € de plus-value nette imposable
       pvimmo_exoneration_cession   nombre, en € de prix de cession
       ir_abattement_frais_pro      { taux, minimum, plafond }, en fraction et en €  */
  pvimmo_surtaxe_seuil: {
    libelle: "Taxe sur les plus-values immobilières élevées : seuil de déclenchement",
    valeur: 50000, unite: "€",
    base: "CGI art. 1609 nonies G — article cité par le BOFiP et service-public ; texte Légifrance non consulté (accès refusé depuis l'environnement de vérification)",
    doctrine: "BOI-RFPI-TPVIE-20 § 20 à 50 (version du 18/07/2023)",
    source: "https://bofip.impots.gouv.fr/bofip/8597-PGP.html/identifiant=BOI-RFPI-TPVIE-20-20230718",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "BOFiP : « La taxe est due par le cédant dès lors que le montant de la plus-value imposable réalisée est supérieur à 50 000 € » — la taxe est donc due au-delà de 50 000 €, pas à 50 000 € tout rond. Le seuil s'apprécie après l'abattement pour durée de détention. Une fois le seuil franchi, le taux s'applique au montant total de la plus-value, « dès le premier euro ». Pluralité de cédants : seuil apprécié sur la quote-part de chaque indivisaire, concubin ou partenaire de PACS ; pour un bien de communauté, il est admis de l'apprécier sur la quote-part de chaque époux. Distinct du barème de la taxe (entrée pvimmo_surtaxe), qui comporte des mécanismes de lissage. Recoupé avec service-public F10864 (vérifié le 15 avril 2026) : « Une taxe supplémentaire s'applique en cas de plus-value imposable supérieure à 50 000 € »."
  },
  pvimmo_exoneration_cession: {
    libelle: "Plus-value immobilière : exonération des cessions de faible montant",
    valeur: 15000, unite: "€",
    base: "CGI art. 150 U, II-6° — article cité par le BOFiP ; texte Légifrance non consulté (accès refusé depuis l'environnement de vérification)",
    doctrine: "BOI-RFPI-PVI-10-40-70 § 1 à 100 (version du 14/04/2014)",
    source: "https://bofip.impots.gouv.fr/bofip/4290-PGP.html/identifiant=BOI-RFPI-PVI-10-40-70-20140414",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "BOFiP : plus-value exonérée d'impôt sur le revenu, « et par suite de prélèvements sociaux », « lorsque le prix de cession est inférieur ou égal à 15 000 € » — un prix de 15 000 € exactement est donc exonéré. Seuil apprécié bien par bien et non annuellement, sur la valeur en pleine propriété. Indivision : seuil apprécié « au regard de chaque quote-part indivise, quelle que soit la valeur totale du bien cédé » (exemple BOFiP : bien vendu 70 000 €, indivisaire à 20 % exonéré avec 14 000 €, indivisaire à 80 % imposable). Époux : « il est admis […] d'apprécier le seuil de 15 000 € dans les mêmes conditions que pour les biens détenus en indivision, y compris en cas de mariage sous le régime de la communauté légale ou conventionnelle ». Le BOFiP ne traite pas à part les partenaires de PACS sur ce seuil (non vérifié). Démembrement : seuil apprécié sur la valeur en pleine propriété. Recoupé avec service-public F10864 (vérifié le 15 avril 2026) : exonération si le « prix de vente ne dépasse pas 15 000 € »."
  },
  ir_abattement_frais_pro: {
    libelle: "Salaires : déduction forfaitaire pour frais professionnels",
    valeur: { taux: 0.10, minimum: 509, plafond: 14555 }, unite: "€",
    base: "CGI art. 83, 3°, al. 2 — article cité par le BOFiP ; texte Légifrance non consulté (accès refusé depuis l'environnement de vérification)",
    doctrine: "BOI-RSA-BASE-30-50-20 (version du 01/03/2019) · BOI-BAREME-000035 § 70 (version du 17/02/2026)",
    source: "https://bofip.impots.gouv.fr/bofip/10855-PGP.html/identifiant=BOI-BAREME-000035-20260217",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "Revenus perçus en 2025, imposés en 2026. BOFiP BOI-BAREME-000035, tableau « Montant 2025 » : minimum 509 €, plafond 14 555 € (2024 : 504 € et 14 426 €). Recoupé avec la notice 2042 « Déclaration des revenus 2025 » (« Déduction 10 % (maximum 14 555 €) », « au minimum de 509 € »), la notice 2041-GP 2026 (« pour l'imposition des rémunérations perçues en 2025, 14 555 € ») et impots.gouv.fr (« au minimum, à 509 € (sauf si la rémunération déclarée est inférieure) ; au maximum, à 14 555 € »). Calculée séparément pour chaque membre du foyer ; le minimum ne peut pas dépasser le salaire lui-même. Exclue en cas d'option pour les frais réels."
  },

  /* Cotisations sociales des dirigeants. Lues par le moteur générique de
     calculs.js (cotisationsIndependant, cotisationsSalaire). Un barème est
     décrit comme des données, ligne par ligne, pour être recopié depuis la
     source sans toucher au code. Formes attendues de `valeur` :

     pass_annuel : nombre, plafond annuel de la sécurité sociale (€).

     tns_cotisations et assimile_salarie_cotisations :
       {
         assiettes: {                       // assiettes nommées
           <nom>: {
             base: "avant" | "apres" | "brut",
               // avant : bénéfice avant cotisations (indépendant)
               // apres : bénéfice diminué des cotisations déductibles (indépendant ;
               //         calcul itératif)
               // brut  : salaire brut (assimilé salarié)
             facteur: nombre | absent,          // ex. part du brut retenue pour la CSG
             facteurJusquaPass: nombre | absent,// facteur appliqué jusqu'à N PASS seulement
             abattement: fraction | absent,     // abattement proportionnel
             abattementMinPass, abattementMaxPass: nombre | absent  // bornes, en PASS
           }
         },
         lignes: [{
           libelle: "…",
           payeur: "independant" | "employeur" | "salarie",
           assiette: "<nom>",
           mode: "tranches" | "progressif" | "seuil",
           tranches: [{ jusquaPass: nombre | null, taux }],  // marginal ; null = sans plafond
           points:   [{ pass, taux }],   // progressif : taux interpolé linéairement selon
                                         // assiette / PASS, appliqué à toute l'assiette
           seuilPass, taux, plafondPass, // seuil : taux appliqué à toute l'assiette (limitée
                                         // à plafondPass) dès qu'elle dépasse seuilPass
           plafondPass: nombre | absent, // progressif ou seuil : assiette limitée à n PASS
           plancherPass: nombre | absent,// assiette minimale de la ligne, en PASS
           plancher: nombre | absent,    // assiette minimale de la ligne, en € (si publiée en €)
           minimum: nombre | absent,     // cotisation minimale de la ligne, en €
           deductibleIR: true | false    // déductible du revenu imposable
         }],
         hypotheses: "…"                 // effectif, taux AT, statut cadre, etc.
       }                                                                          */
  pass_annuel: {
    libelle: "Plafond annuel de la sécurité sociale (PASS)",
    valeur: 48060, unite: "€",
    base: "Arrêté annuel portant fixation du plafond de la sécurité sociale pour 2026 (référence non relevée sur les pages consultées) · décret n° 2021-989 du 27 juillet 2021 (modalités de fixation), cité par service-public",
    doctrine: null,
    source: "https://www.service-public.gouv.fr/entreprendre/actualites/A15386",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "Valeur pour les rémunérations et revenus de 2026. Service-public A15386 (mise à jour le 2 décembre 2026) : « 48 900 € en valeur annuelle (contre 48 060 € en 2026) » ; valeur mensuelle 2026 : 4 005 €. Recoupé avec service-public F11677 (« le plafond annuel de Sécurité sociale, soit 48 060 € ») et F23890 (« 48 060 € qui correspond à un PASS »). Changement de millésime : le PASS 2027 est fixé à 48 900 € par l'arrêté du 18 novembre 2026."
  },
  tns_cotisations: {
    libelle: "Cotisations et contributions sociales des travailleurs indépendants (hors micro)",
    valeur: {
      assiettes: {
        revenu: { base: "avant", abattement: 0.26, abattementMinPass: 0.0176, abattementMaxPass: 1.30 }
      },
      lignes: [
        { libelle: "Maladie-maternité", payeur: "independant", assiette: "revenu", mode: "progressif",
          points: [{ pass: 0, taux: 0 }, { pass: 0.2, taux: 0 }, { pass: 0.4, taux: 0.015 }, { pass: 0.6, taux: 0.04 },
                   { pass: 1.1, taux: 0.065 }, { pass: 2, taux: 0.077 }, { pass: 3, taux: 0.085 }],
          plafondPass: 3, deductibleIR: true },
        { libelle: "Maladie-maternité au-delà de 3 PASS", payeur: "independant", assiette: "revenu", mode: "tranches",
          tranches: [{ jusquaPass: 3, taux: 0 }, { jusquaPass: null, taux: 0.065 }], deductibleIR: true },
        { libelle: "Indemnités journalières", payeur: "independant", assiette: "revenu", mode: "tranches",
          tranches: [{ jusquaPass: 5, taux: 0.005 }, { jusquaPass: null, taux: 0 }], plancherPass: 0.4, deductibleIR: true },
        { libelle: "Retraite de base", payeur: "independant", assiette: "revenu", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.1787 }, { jusquaPass: null, taux: 0.0072 }], plancher: 5409, deductibleIR: true },
        { libelle: "Retraite complémentaire", payeur: "independant", assiette: "revenu", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.081 }, { jusquaPass: 4, taux: 0.091 }, { jusquaPass: null, taux: 0 }], deductibleIR: true },
        { libelle: "Invalidité-décès", payeur: "independant", assiette: "revenu", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.013 }, { jusquaPass: null, taux: 0 }], plancherPass: 0.115, deductibleIR: true },
        { libelle: "Allocations familiales", payeur: "independant", assiette: "revenu", mode: "progressif",
          points: [{ pass: 1.1, taux: 0 }, { pass: 1.4, taux: 0.031 }], deductibleIR: true },
        { libelle: "CSG déductible", payeur: "independant", assiette: "revenu", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.068 }], deductibleIR: true },
        { libelle: "CSG non déductible et CRDS", payeur: "independant", assiette: "revenu", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.029 }], deductibleIR: false },
        { libelle: "Contribution à la formation professionnelle (commerçant)", payeur: "independant", assiette: "revenu", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.0025 }, { jusquaPass: null, taux: 0 }], plancherPass: 1, deductibleIR: false }
      ],
      hypotheses: "Artisan, commerçant ou profession libérale non réglementée affilié à la Sécurité sociale des indépendants, en métropole ; contribution à la formation professionnelle au taux des commerçants et professions libérales non réglementées (0,25 % du PASS ; artisan 0,29 %, avec conjoint collaborateur 0,34 %), sans conjoint collaborateur ; année complète d'activité, hors deux premières années (cotisations provisionnelles forfaitaires) et hors régularisation ; ni RSA ni prime d'activité (sinon pas de cotisations minimales) ; pas de revenus de remplacement ; plancher de retraite de base de 5 409 € valable pour 2026 seulement."
    },
    base: "CSS art. L. 131-6 (modifié par la loi n° 2023-1250 du 26 décembre 2023, art. 18) et L. 136-3 (modifié par la loi n° 2025-199 du 28 février 2025, art. 13) · art. D. 136-5 (créé par le décret n° 2024-688 du 5 juillet 2024) · art. D. 621-2 et D. 621-3 (maladie, indemnités journalières) · art. D. 633-2 et D. 633-3 (retraite de base) · art. D. 632-1 et D. 632-2 (invalidité-décès) · art. D. 613-1 (allocations familiales) · CGI art. 154 quinquies (CSG déductible)",
    doctrine: null,
    source: "https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/taux-cotisations-ac-plnr.html",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "QUATRIÈME PASSE (5 décembre 2026) — barème saisi : chaque élément a au moins deux sources concordantes, dont le texte lu sur Légifrance quand il a pu être trouvé. Barème réformé, appliqué par l'URSSAF « à partir d'avril 2026 » aux revenus de 2025 (régularisation) et aux cotisations de 2026. ASSIETTE — CSS art. L. 131-6 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000048683707) : les cotisations des indépendants non agricoles hors micro « sont assises sur l'assiette définie à l'article L. 136-3 » ; art. L. 136-3 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051284498) : assiette égale aux produits de l'activité « diminué du montant des charges que l'acquisition de ces produits nécessitent », qui « fait l'objet d'un abattement de 26 % », lequel « ne peut être ni inférieur à un montant plancher, fixé par décret, » ni supérieur à un montant plafond ; art. D. 136-5 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049899286, créé par le décret n° 2024-688, applicable aux périodes courant à compter du 1er janvier 2025) : « Le montant plancher prévu au III de l'article L. 136-3 est fixé à 1,76 % » et « Le montant plafond mentionné au III de l'article L. 136-3 est fixé à 130 % » de la valeur annuelle du plafond. Recoupé avec la brochure IR 2026 d'impots.gouv (p. 185, revenus 2025 : abattement 26 %, minimum 829 €, maximum 61 230 €), cohérente avec le PASS 2025 de 47 100 € publié par l'URSSAF (« Plafonds de la Sécurité sociale ») : 1,76 % × 47 100 = 828,96 € ; 130 % × 47 100 = 61 230 € ; en 2026 : 845,86 € et 62 478 €. Revenu soumis à l'abattement : URSSAF, « Réforme de l'assiette sociale » (mise à jour le 7 mai 2026) et service-public F23890 (vérifié le 8 octobre 2026) — « le chiffre d'affaires moins les charges de l'entreprise, autres que les cotisations sociales et la CSG déductibles fiscalement » (EI à l'IR), « la rémunération moins les frais professionnels réels, autres que les cotisations sociales et la CSG déductibles fiscalement » (IS) : c'est le bénéfice avant cotisations (base « avant »). Assiette unique pour les cotisations et la CSG-CRDS : URSSAF (« Une seule assiette pour les cotisations sociales et la CSG-CRDS : le revenu brut abattu de 26 % »). TAUX — maladie-maternité : art. D. 621-2 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049904592) : taux nul sous 20 % du plafond, puis T1 = 1,5 % (40 %), T2 = 4 % (60 %), T3 = 6,5 % (110 %), T4 = 7,7 % (200 %), T5 = 8,5 % (300 %), « lorsque le montant annuel de leur assiette de cotisations est inférieur à trois fois la valeur annuelle du plafond » ; au-delà, 6,5 % sur la part qui dépasse 3 PASS (URSSAF, « Part des revenus supérieure 144 180 € (300 % du Pass) : 6,50 % » ; support URSSAF-DGFiP du 7 avril 2026, « Maladie complémentaire : 6,5% de la part de l'assiette supérieure à 3 PASS »). Le taux interpolé s'applique à toute l'assiette (formules de service-public F23890, par ex. [1,5×[revenus−(0,20×48 060 €)]/(0,20×48 060 €)]). Indemnités journalières : art. D. 621-3 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049904537) : 0,50 %, plafond de cinq PASS, cotisation qui « ne peut être calculée sur une assiette inférieure à 40 % de la valeur annuelle du plafond » ; concorde avec l'URSSAF (assiette minimale 19 224 €, 96 €). Retraite de base : art. D. 633-3 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049904636) : « 17,15 % » dans la limite du plafond et « 0,72 % » sur la totalité, soit 17,87 % jusqu'au PASS et 0,72 % au-delà en tranches marginales ; URSSAF et F23890 : « 17,87 % » jusqu'à 48 060 €, « 0,72 % » au-delà ; minimum, art. D. 633-2 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000048838330) : assiette d'au moins « 450 fois le montant horaire du salaire minimum de croissance en vigueur le 1er janvier de l'année considérée », si l'affiliation dure au moins quatre-vingt-dix jours dans l'année ; SMIC horaire au 1er janvier 2026 : 12,02 € (service-public F24542) ; 450 × 12,02 = 5 409 €, montant publié par l'URSSAF (967 € de cotisation minimale). Retraite complémentaire : 8,10 % jusqu'au PASS, 9,10 % de 1 à 4 PASS (URSSAF ; F23890 : « 8,1 % », « 9,1 % » jusqu'à 192 240 €) ; pas de minimum publié. Invalidité-décès : art. D. 632-2 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000036471466) : « fixé à 1,3 % » ; art. D. 632-1 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000041966755) : assise sur les revenus « dans la limite du plafond », assiette minimale de « 11,5 % de la valeur du plafond » ; concorde avec l'URSSAF (5 527 €, 72 €) et F23890 (1,30 % jusqu'à 48 060 €). Allocations familiales : art. D. 613-1 (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000041966324) : « Nul » jusqu'à 110 % du plafond, « Egal à 3,10 % » au-delà de 140 %, entre les deux « Taux = [(T1)/ (0,3 × PSS)] × (r-1,1 × PSS) », appliqué à tout le revenu ; concorde avec l'URSSAF et F23890. CSG-CRDS : 9,70 % sur les revenus d'activité (URSSAF ; F23890 : CSG 9,2 %, CRDS 0,5 %). Part déductible : CGI art. 154 quinquies (https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000054336634, en vigueur depuis le 27 juin 2026) : CSG déductible « à hauteur de 6,8 points », du « bénéfice imposable, au titre desquels la contribution a été acquittée » ; service-public F2971, « Autres revenus professionnels » : partie déductible 6,8 %. D'où 6,8 % déductible et 2,4 % + 0,5 % = 2,9 % non déductible. Déductibilité des cotisations elles-mêmes : l'URSSAF et service-public parlent des « cotisations sociales et la CSG déductibles fiscalement ». Contribution à la formation professionnelle : forfaitaire, 0,25 % du PASS = 120 € pour un commerçant ou une profession libérale non réglementée (URSSAF ; F23890 : « égal à 0,25 % de 48 060 € […] Il est ainsi égal à 120 € ») ; représentée par une ligne de 0,25 % plafonnée à 1 PASS avec une assiette minimale de 1 PASS. RÉSERVES — (1) la déductibilité fiscale de la contribution à la formation professionnelle n'a pas été vérifiée : la ligne est marquée non déductible par prudence (effet de l'ordre de 120 € × taux marginal) ; (2) l'art. D. 621-3 lu porte la mention « Modifié par Décret n° 2026-1017 du 2 novembre 2026 » : le taux et l'assiette minimale relevés sont ceux de la version en vigueur, concordants avec l'URSSAF ; (3) pour le gérant majoritaire à l'IS, le moteur traite la part du bénéfice consacrée à la rémunération (cotisations comprises) comme le revenu avant cotisations : c'est la lecture de « rémunération moins les frais professionnels réels, autres que les cotisations sociales », dans le cas où la société prend en charge les cotisations ; (4) professions libérales réglementées, Cipav, DROM et Alsace-Moselle : non couverts. Recalcul à la main (bénéfice de 60 000 € avant cotisations, PASS 48 060 €) : abattement 26 % = 15 600 € (entre 845,86 et 62 478) ; assiette 44 400 € (0,9238 PASS) ; maladie : taux 4 + 2,5 × (0,9238 − 0,6)/0,5 = 5,619 %, soit 2 494,94 € ; indemnités journalières 222,00 € ; retraite de base 7 934,28 € ; retraite complémentaire 3 596,40 € ; invalidité-décès 577,20 € ; allocations familiales 0 € ; CSG déductible 3 019,20 € ; CSG non déductible et CRDS 1 287,60 € ; formation professionnelle 120,15 € ; total 19 251,77 € ; déductible 17 844,02 € ; résultat fiscal 42 155,98 €. Historique des passes précédentes, conservé ci-après. Le barème URSSAF est désormais lisible et concorde avec service-public F23890 ligne par ligne, mais trois éléments manquent pour le saisir sans rien inventer (voir « Manquent »). Relevé sur urssaf.fr, « Taux de cotisations - Artisan, commerçant et profession libérale non réglementée » (mis à jour le 27 février 2026), en métropole, barème réformé appliqué « à partir d'avril 2026 avec l'ouverture de la campagne de la déclaration des revenus 2025 » : maladie-maternité 0 % sous 9 612 € (20 % du PASS), puis « Taux progressif » de 0 % à 1,50 % (40 % du PASS), de 1,50 % à 4 % (60 %), de 4 % à 6,50 % (110 %), de 6,50 % à 7,70 % (200 %), de 7,70 % à 8,50 % (300 %), et « Part des revenus supérieure 144 180 € (300 % du Pass) : 6,50 % » ; indemnités journalières 0,50 % « dans la limite de 240 300 € (5 plafonds) », assiette minimale 19 224 € (40 % du PASS) ; retraite de base 17,87 % jusqu'à 48 060 € et 0,72 % sur la « Part des revenus supérieure à 48 060 € », minimum sur 5 409 € (« 450 × Smic horaire »), soit 967 € ; retraite complémentaire 8,10 % jusqu'au PASS et 9,10 % entre 1 et 4 PASS ; invalidité-décès 1,30 % jusqu'au PASS, minimum sur 5 527 € (11,5 % du PASS), soit 72 € ; allocations familiales 0 % sous 110 % du PASS, progressives jusqu'à 3,10 % à 140 % du PASS, 3,10 % au-delà ; CSG-CRDS 9,70 % sur les revenus d'activité ; CFP 0,25 % du PASS (commerçant, PLNR), 0,29 % (artisan), 0,34 % (avec conjoint collaborateur). Assiette : page URSSAF « Réforme de l'assiette sociale » (mise à jour le 7 mai 2026, https://www.urssaf.fr/accueil/independant/comprendre-payer-cotisations/reforme-cotisations-independants.html) : « Une seule assiette pour les cotisations sociales et la CSG-CRDS : le revenu brut abattu de 26 % » ; « L'abattement forfaitaire de 26 % remplace la déduction des cotisations » ; la même page détaille la retraite de base « 17,87 % (17,15 + 0,72) » jusqu'au PASS, ce qui confirme que 0,72 % s'applique à la totalité du revenu (tranches marginales 17,87 % puis 0,72 %). Recoupé avec le support URSSAF-DGFiP du 7 avril 2026 (https://www.urssaf.fr/files/live/sites/urssaffr/files/autres/2026-04-07-urssaf-dgfip-webinaire-reforme-assiette-ti-pam.pdf), qui confirme chaque taux et la divergence de service-public : maladie « 0% à 8,5% pour l'assiette comprise entre 0 et 3 PASS », puis « Maladie complémentaire : 6,5% de la part de l'assiette supérieure à 3 PASS ». La formule de F23890 pour la tranche de 2 à 3 PASS ([1,2 × (revenus − 2 PASS) / PASS] + 7,7, soit 8,90 % à 3 PASS) contredit les deux sources URSSAF et son propre tableau (7,70 % à 8,50 %) : l'URSSAF est retenue. VÉRIFICATION DU 5 DÉCEMBRE 2026 (troisième passe) — acquis : MINIMUMS, relevés sur la même page URSSAF (rubrique « Vos cotisations minimales », métropole) : indemnités journalières, base « 19 224 € (40 % du plafond annuel de la Sécurité sociale - Pass) », taux 0,50 %, « Montant minimal annuel » 96 € ; retraite de base, base « 5 409 € (450 × Smic horaire) », 17,87 %, 967 € ; invalidité-décès, base « 5 527 € (11,5 % du Pass) », 1,30 %, 72 € ; formation professionnelle, base « 48 060 € (1 Pass) », « 0,25 % - 0,29 % - 0,34 % », « 120 € pour les commerçants ou les professions libérales non réglementées, 139 € pour les artisans et 163 € pour les commerçants ou les professions libérales non réglementées avec conjoint collaborateur » ; « les cotisations minimales ne s'appliquent pas si vous êtes bénéficiaire du RSA ou de la prime d'activité ». Recalculé à la main : 19 224 × 0,50 % = 96,12 ; 5 409 × 17,87 % = 966,59 ; 5 527 × 1,30 % = 71,85 ; 48 060 × 0,25 % = 120,15 — concordant avec les montants publiés. Ces minimums sont représentables (plancherPass 0,4 et 0,115, plancher 5409 en €, CFP en minimum) mais n'ont qu'une source officielle ; le webinaire URSSAF-DGFiP confirme les taux de la CFP (« 0,29% du PASS pour les artisans », « 0,25% du PASS pour les commerçants », « 0,25% du PASS pour les PL NR ») mais pas les assiettes minimales. MALADIE AU-DELÀ DE 3 PASS : désormais représentable (ligne « progressif » avec plafondPass 3, points 0,2/0 ; 0,4/1,5 % ; 0,6/4 % ; 1,1/6,5 % ; 2/7,7 % ; 3/8,5 %, plus une ligne en tranches à 6,5 % au-delà de 3 PASS) ; la page « Réforme de l'assiette sociale » de l'URSSAF le confirme : « Part de revenu supérieure à 300% du Pass : taux à 6,5% ». ASSIETTE : la brochure IR 2026 (https://www.impots.gouv.fr/www2/fichiers/documentation/brochure/ir_2026/pdf_som/11-bis_decla_fusion_fisc_183a196.pdf, p. 185, tableau « Calcul de l'abattement ») : taux 26 % pour les entreprises à l'IR au réel et à l'IS, « Abattement minimum » 829 €, « Abattement maximum » 61 230 € ; service-public A18879 (20 avril 2026, https://entreprendre.service-public.gouv.fr/actualites/A18879) : « Ce montant bénéficie d'un abattement forfaitaire automatique de 26 % » ; service-public F23890 : abattement « appliqué par l'Urssaf (cet abattement s'apparente aux cotisations sociales et à la CSG déductible) ». MANQUENT TOUJOURS : (1) les bornes de l'abattement exprimées en PASS, ou leurs montants pour les revenus 2026 — 829 € et 61 230 € valent pour les revenus 2025 (PASS 2025 non relevé au registre) ; la règle « 1,76 % du PASS » et « 130 % du PASS » n'apparaît que sur des sites secondaires (cabinets, blogs), non retenus ; ni l'URSSAF (pages taux, réforme, notice de déclaration 2026 https://www.urssaf.fr/files/live/sites/urssaffr/files/outils-documentation/formulaires-modeles/independant-notice-revenus-2026.pdf, webinaire), ni impots.gouv (page « La réforme de l'assiette sociale », dépliant 6913), ni service-public (F23890, F33351, A18879) ne l'écrivent ; le BOSS et Légifrance (décret n° 2024-688, art. D. 136-5 CSS cité par des sites secondaires) n'ont pas pu être ouverts : boss.gouv.fr coupe la connexion TLS, Légifrance répond 403 par une page « Vérification de sécurité en cours », y compris depuis un navigateur Chromium ; (2) la part de CSG déductible du revenu imposable : service-public F2971 (vérifié le 1er décembre 2026, https://www.service-public.gouv.fr/particuliers/vosdroits/F2971), rubrique « Autres revenus professionnels » (BIC, BNC, BA) : taux de CSG 9,2 %, « Partie CSG déductible pour l'impôt sur le revenu » 6,8 %, CRDS 0,5 % — mais la même ligne donne une assiette de « 98,25 % du revenu brut », propre aux salariés et contraire à l'assiette unique de la réforme ; aucune seconde source officielle (URSSAF, BOFiP, CGI art. 154 quinquies) n'a été lue : non saisi. Le barème reste donc non chiffré. Points représentables mais à décider : le minimum de retraite de base exprimé en SMIC horaire (plancher de 5 409 € en euros, valable pour 2026 seulement) ; la CFP forfaitaire, qui impose une hypothèse sur la profession (commerçant ou artisan)."
  },
  assimile_salarie_cotisations: {
    libelle: "Cotisations sociales d'un dirigeant assimilé salarié (président de SAS ou de SASU)",
    valeur: {
      assiettes: {
        brut: { base: "brut" },
        csg: { base: "brut", facteur: 0.9825, facteurJusquaPass: 4 }
      },
      lignes: [
        { libelle: "Maladie, maternité, invalidité, décès (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.13 }], deductibleIR: false },
        { libelle: "Vieillesse plafonnée (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.0855 }, { jusquaPass: null, taux: 0 }], deductibleIR: false },
        { libelle: "Vieillesse déplafonnée (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.0211 }], deductibleIR: false },
        { libelle: "Allocations familiales (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.0525 }], deductibleIR: false },
        { libelle: "Contribution solidarité autonomie (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.003 }], deductibleIR: false },
        { libelle: "Contribution au dialogue social (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.00016 }], deductibleIR: false },
        { libelle: "Fnal, moins de 50 salariés (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.001 }, { jusquaPass: null, taux: 0 }], deductibleIR: false },
        { libelle: "Formation professionnelle, moins de 11 salariés (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.0055 }], deductibleIR: false },
        { libelle: "Taxe d'apprentissage, part principale (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.0059 }], deductibleIR: false },
        { libelle: "Taxe d'apprentissage, solde (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.0009 }], deductibleIR: false },
        { libelle: "Accidents du travail, hypothèse d'activité de bureau (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.0064 }], deductibleIR: false },
        { libelle: "Retraite complémentaire Agirc-Arrco (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.0472 }, { jusquaPass: 8, taux: 0.1295 }, { jusquaPass: null, taux: 0 }], deductibleIR: false },
        { libelle: "Contribution d'équilibre général (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.0129 }, { jusquaPass: 8, taux: 0.0162 }, { jusquaPass: null, taux: 0 }], deductibleIR: false },
        { libelle: "Contribution d'équilibre technique (employeur)", payeur: "employeur", assiette: "brut", mode: "seuil",
          seuilPass: 1, taux: 0.0021, plafondPass: 8, deductibleIR: false },
        { libelle: "Apec (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 4, taux: 0.00036 }, { jusquaPass: null, taux: 0 }], deductibleIR: false },
        { libelle: "Prévoyance des cadres (employeur)", payeur: "employeur", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.015 }, { jusquaPass: null, taux: 0 }], deductibleIR: false },
        { libelle: "Vieillesse plafonnée (salarié)", payeur: "salarie", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.069 }, { jusquaPass: null, taux: 0 }], deductibleIR: true },
        { libelle: "Vieillesse déplafonnée (salarié)", payeur: "salarie", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.004 }], deductibleIR: true },
        { libelle: "Retraite complémentaire Agirc-Arrco (salarié)", payeur: "salarie", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.0315 }, { jusquaPass: 8, taux: 0.0864 }, { jusquaPass: null, taux: 0 }], deductibleIR: true },
        { libelle: "Contribution d'équilibre général (salarié)", payeur: "salarie", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 1, taux: 0.0086 }, { jusquaPass: 8, taux: 0.0108 }, { jusquaPass: null, taux: 0 }], deductibleIR: true },
        { libelle: "Contribution d'équilibre technique (salarié)", payeur: "salarie", assiette: "brut", mode: "seuil",
          seuilPass: 1, taux: 0.0014, plafondPass: 8, deductibleIR: true },
        { libelle: "Apec (salarié)", payeur: "salarie", assiette: "brut", mode: "tranches",
          tranches: [{ jusquaPass: 4, taux: 0.00024 }, { jusquaPass: null, taux: 0 }], deductibleIR: true },
        { libelle: "CSG déductible (salarié)", payeur: "salarie", assiette: "csg", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.068 }], deductibleIR: true },
        { libelle: "CSG non déductible et CRDS (salarié)", payeur: "salarie", assiette: "csg", mode: "tranches",
          tranches: [{ jusquaPass: null, taux: 0.029 }], deductibleIR: false }
      ],
      hypotheses: "Président de SAS ou de SASU sans contrat de travail, rémunéré, assimilé salarié et cadre ; société de moins de 11 salariés (Fnal à 0,10 % dans la limite du plafond, formation professionnelle à 0,55 %), en métropole hors Alsace-Moselle ; taux d'accidents du travail des fonctions support administratives (0,64 %, voir at_taux_bureau), retenu comme hypothèse d'activité de bureau ; ni assurance chômage ni AGS ; ni réduction générale dégressive ni taux réduits maladie et allocations familiales (supprimés au 1er janvier 2026 ; la réduction générale exige l'affiliation à l'assurance chômage) ; prévoyance des cadres au minimum conventionnel de 1,50 % de la tranche 1, sans contrat plus favorable ni part salariale ; pas de versement mobilité (selon la commune et l'effectif), pas de forfait social, pas de mutuelle ni d'avantage en nature. Non modélisés : l'éventuelle CSG-CRDS sur la contribution patronale de prévoyance et le traitement fiscal de cette contribution (non vérifiés) ; la majoration de l'assiette du Fnal pour congés payés, propre aux salariés."
    },
    base: "CSS art. D. 242-3 (maladie, maternité, invalidité, décès), D. 242-4 (vieillesse et veuvage, modifié par le décret n° 2025-1446 du 31 décembre 2025, art. 1), D. 241-3-1 (allocations familiales, modifié par le décret n° 2025-887 du 4 septembre 2025, art. 1) — lus sur Légifrance · CCH art. L. 813-5 (Fnal) — lu sur Légifrance · ANI du 17 novembre 2017 relatif à la prévoyance des cadres, art. 1er et 2.1 — lu sur Légifrance · ANI Agirc-Arrco (circulaire 2025-16-SG-DRJ) · arrêté du 30 décembre 2025 (taux AT, voir at_taux_bureau) · C. trav. art. L. 2135-10, L. 2135-15-1 et D. 2135-34 (dialogue social), CSS art. L. 137-40 (CSA), CSS art. L. 136-1 à L. 136-8 (CSG), cités par service-public, non consultés sur Légifrance",
    doctrine: null,
    source: "https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/taux-cotisations-secteur-prive.html",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "CINQUIÈME PASSE (5 décembre 2026) — barème saisi : chaque ligne a au moins deux sources concordantes, dont une officielle. (1) VIEILLESSE — CSS art. D. 242-4, version en vigueur depuis le 1er janvier 2026 (« Modifié par Décret n°2025-1446 du 31 décembre 2025 - art. 1 », LEGIARTI000053302465, lu sur https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006194382) : « Le taux de la cotisation des assurances vieillesse et veuvage est fixé comme indiqué dans le tableau suivant » ; ligne « A compter du 1er janvier 2026 » : sur la part de la rémunération « dans la limite du plafond prévu au premier alinéa de l'article L. 241-3 », employeur 8,55 %, salarié 6,9 % ; « SUR LA TOTALITÉ de la rémunération », employeur 2,11 %, salarié 0,40 %. Concorde avec l'URSSAF (« Taux de cotisations - Secteur privé », mis à jour le 1er janvier 2026 : « 2,11 % sur la totalité et 8,55 % dans la limite du plafond » ; part salariale « 0,40 % sur la totalité et 6,90 % dans la limite du plafond ») et service-public F2302 (vieillesse déplafonnée 0,40 %, plafonnée 6,90 % « jusqu'à 4 005 € par mois »). (2) MALADIE — CSS art. D. 242-3 (LEGIARTI000036679615, en vigueur depuis le 8 mars 2018, lu sur Légifrance, section LEGISCTA000006194383) : taux « fixé à 13 % à la charge de l'employeur, sur la totalité des rémunérations ou gains de l'intéressé » ; concorde avec l'URSSAF (« Taux plein à 13 % »). (3) ALLOCATIONS FAMILIALES — CSS art. D. 241-3-1 (LEGIARTI000052196883, en vigueur depuis le 1er janvier 2026, modifié par le décret n° 2025-887 du 4 septembre 2025, lu sur Légifrance) : « Le taux des cotisations d'allocations familiales prévues aux 1°, 2° et 3° de l'article L. 241-6 est fixé à 5,25 % » ; concorde avec l'URSSAF (« Taux plein à 5,25 % », et page « La cotisation d'allocations familiales » : « généralement fixé à 5,25 % »). (4) FNAL — CCH art. L. 813-5 (en vigueur depuis le 1er janvier 2020, lu sur https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000038815002 ; l'ancien CSS art. L. 834-1 est abrogé par l'ordonnance n° 2019-770 du 17 juillet 2019) : « 1° Par application d'un taux de 0,1 % sur la part des revenus d'activité » […] « dans la limite du plafond mentionné au premier alinéa de l'article L. 241-3 du code de la sécurité sociale » […] « pour les employeurs occupant moins de cinquante salariés » ; « 2° Pour les autres employeurs, par application d'un taux de 0,5 % » ; concorde avec l'URSSAF (« Fnal (effectif de moins de 50 salariés) 0,10 % dans la limite du plafond »). (5) PRÉVOYANCE DES CADRES — ANI du 17 novembre 2017 (https://www.legifrance.gouv.fr/conv_coll/id/KALITEXT000036732007), art. 1er : « Les employeurs s'engagent à verser, pour tout bénéficiaire visé à l'article 2 du présent accord, une cotisation à leur charge exclusive, égale à 1,50 % de la tranche de rémunération inférieure au plafond fixé pour les cotisations de sécurité sociale » ; art. 2.1 : « Le régime est, en outre, obligatoirement applicable : » […] « – aux personnes exerçant des fonctions de direction non visées par les arrêtés de mise en ordre des salaires lorsqu'elles sont considérées comme des salariés pour l'application de la législation de la sécurité sociale ; ». Le texte ne pose pas de condition de contrat de travail. Concorde avec l'URSSAF, « L'Acre : l'aide pour les créateurs et repreneurs » (mise à jour le 27 octobre 2026, https://www.urssaf.fr/accueil/exoneration-acre-createur.html) : pour les « Créateurs assimilés salariés », restent dues notamment la « cotisation prévoyance des cadres », le Fnal, la contribution solidarité autonomie, les accidents du travail et la retraite complémentaire ; et avec service-public F36007 (vérifié le 21 février 2026) : le président « bénéficie d'une assurance maladie-maternité, des allocations familiales, assurance contre les accidents du travail, une assurance retraite de base, une assurance retraite complémentaire et une assurance prévoyance ». RÉSERVE : le texte vise les « fonctions de direction […] non visées par les arrêtés de mise en ordre des salaires » ; aucune source lue ne l'applique nommément au président de SAS ; l'URSSAF le fait implicitement. Le 1,50 % est un minimum conventionnel : un contrat plus favorable relève de la société. (6) AUTRES LIGNES — CSA 0,30 % (URSSAF ; service-public F32872, vérifié le 1er janvier 2026 : « Le taux de la CSA est de 0,30 % ») ; dialogue social 0,016 % (URSSAF ; F33308, vérifié le 21 janvier 2026 : « Le taux de la contribution est fixé à 0,016 % ») ; formation professionnelle 0,55 % (URSSAF : « Pour une entreprise de moins de 11 salariés : 0,55 % » ; F22570, vérifié le 21 janvier 2026 : « Le taux de la contribution légale à la formation professionnelle est de 0,55 % de la masse salariale brute », mandataires sociaux compris) ; taxe d'apprentissage (F22574, vérifié le 1er décembre 2026 : « Une part principale de 0,59 % » et « solde » de « 0,09 % », masse salariale comprenant « les sommes versées aux mandataires sociaux […] (titulaires ou non d'un contrat de travail) » ; URSSAF) ; CSG 9,20 % dont 6,80 % déductible et CRDS 0,50 % sur 98,25 % du brut jusqu'à 4 PASS, 100 % au-delà (URSSAF : « sur 98,25 % du salaire brut dans la limite de 192 240 € en 2026 » ; F2302 : « 98,25 % du salaire brut, dans la limite de 192 240 € 100 % au-delà de ce montant ») ; Agirc-Arrco, CEG, CET, Apec : voir la troisième passe ci-après (circulaire Agirc-Arrco 2025-16-SG-DRJ et cahier DSN CT2026) ; AT : at_taux_bureau (arrêté du 30 décembre 2025), valeur recopiée ici et à mettre à jour avec elle. EXCLUSIONS — assurance chômage, AGS, réduction générale, taux réduits : voir ci-après. CAS RECALCULÉS À LA MAIN (PASS 48 060 €) — brut 30 000 € : employeur 11 622,60 € (maladie 3 900 ; vieillesse 2 565 + 633 ; AF 1 575 ; CSA 90 ; dialogue social 4,80 ; Fnal 30 ; formation 165 ; apprentissage 177 + 27 ; AT 192 ; Agirc-Arrco 1 416 ; CEG 387 ; CET 0 ; Apec 10,80 ; prévoyance 450), salarié 6 259,28 € (vieillesse 2 070 + 120 ; Agirc-Arrco 945 ; CEG 258 ; Apec 7,20 ; CSG déductible 2 004,30 et CSG-CRDS non déductible 854,78 sur 29 475), net 23 740,73 €, coût 41 622,60 € ; brut 80 000 € : employeur 30 653,75 €, salarié 16 423,31 €, net 63 576,69 € ; identiques au moteur (cotisationsSalaire). Aucun cas publié par l'URSSAF n'a pu être relevé : le simulateur officiel (mon-entreprise.urssaf.fr) est une application JavaScript non lue. Historique des passes précédentes, conservé ci-après. QUATRIÈME PASSE (5 décembre 2026) — toujours non chiffré, mais deux des manques sont levés. (A) TAUX RÉDUITS MALADIE (7 %) ET ALLOCATIONS FAMILIALES (3,45 %) : sans objet pour un président sans contrat de travail en 2026 ; le taux plein s'applique (13 % et 5,25 %). Service-public A18448 (mise à jour le 6 janvier 2026, https://entreprendre.service-public.gouv.fr/actualites/A18448) : « Réduction de 7 % (plafonnée à 2,25 Smic) Supprimée », « Réduction de 3,45 % (plafonnée à 3,3 Smic) Supprimée » au 1er janvier 2026. URSSAF, « La cotisation d'allocations familiales (AF) » (mise à jour le 10 juin 2026, https://www.urssaf.fr/accueil/employeur/cotisations/liste-cotisations/cotisation-allocation-familiale.html) : « Le taux de la cotisation patronale d'allocations familiales est généralement fixé à 5,25 % » ; le taux de 3,45 % ne subsiste que pour les employeurs bénéficiaires d'« exonérations zonées, exonération Lodéom, aide à domicile ». URSSAF, « Déclaration en 2026 des cotisations d'assurance maladie et d'allocations familiales » (publiée le 24 novembre 2025, https://www.urssaf.fr/accueil/actualites/declaration-cotisation-am-af.html) : l'employeur éligible à la réduction générale dégressive « ne [peut] plus utiliser les CTP 637 (maladie) et 437 (AF) de déduction de complément de taux réduits » ; non éligible, il doit « continuer à utiliser les CTP de complément de taux (635 et 430) ». URSSAF, « La réduction générale dégressive unique » (mise à jour le 13 juillet 2026) : la réduction vise les salariés « pour lesquels l'employeur est soumis à l'obligation d'adhésion au régime d'assurance chômage », ce qui exclut le président sans contrat de travail (voir l'exclusion de l'assurance chômage ci-dessous) ; elle ne joue donc pas dans le simulateur. La page « Taux de cotisations - Secteur privé » (mise à jour le 1er janvier 2026) affiche encore « Taux réduit à 7 % / Taux plein à 13 % » et « Taux réduit à 3,45 % / Taux plein à 5,25 % » : ces taux réduits ne concernent plus que les cas particuliers ci-dessus. (B) TAUX AT/MP : voir at_taux_bureau (0,64 %, arrêté du 30 décembre 2025, lu sur Légifrance), retenu comme hypothèse d'activité de bureau. RESTE À SOURCER — (1) vieillesse patronale 8,55 % plafonnée et 2,11 % déplafonnée : seulement sur deux pages de l'URSSAF (« Taux de cotisations - Secteur privé » ; « La réduction générale dégressive unique », « vieillesse au taux de 10,66 % » = 8,55 + 2,11) ; l'art. D. 242-4 CSS n'a pas pu être localisé sur Légifrance (page de section trop volumineuse), la circulaire Cnav 2026-06 (legislation.lassuranceretraite.fr) n'est pas joignable depuis l'environnement : pas de seconde source indépendante pour 2026 ; (2) prévoyance des cadres (1,50 % de la tranche 1 à la charge de l'employeur, convention de 1947 et ANI du 17 novembre 2017) : son application à un président sans contrat de travail n'a pas été vérifiée ; (3) contribution au dialogue social 0,016 % (URSSAF et service-public F33308, vérifié le 21 janvier 2026 : « Le taux de la contribution est fixé à 0,016 % »), CSA 0,30 % (URSSAF et service-public F32872, vérifié le 1er janvier 2026 : « Le taux de la CSA est de 0,30 % »), Fnal 0,10 % (moins de 50 salariés ; URSSAF seulement), formation professionnelle 0,55 % (moins de 11 salariés ; service-public F22570 : « Les rémunérations versées aux mandataires sociaux […] sont soumises à la CFP ») et taxe d'apprentissage 0,59 % + 0,09 % (service-public F22574 : la masse salariale comprend « les sommes versées aux mandataires sociaux […] (titulaires ou non d'un contrat de travail) ») : non saisies tant que (1) et (2) restent ouverts. Historique des passes précédentes, conservé ci-après. Non chiffré : la page URSSAF des taux du secteur privé est lisible, mais elle ne couvre pas la retraite complémentaire ni le taux d'accidents du travail, et plusieurs lignes dépendent de critères que le registre ne sait pas encore exprimer. Relevé sur urssaf.fr, « Taux de cotisations - Secteur privé » (mis à jour le 1er janvier 2026) — part patronale : maladie, maternité, invalidité, décès « Taux réduit à 7 % / Taux plein à 13 % » ; CSA 0,30 % ; vieillesse « 2,11 % sur la totalité et 8,55 % dans la limite du plafond » ; allocations familiales « Taux réduit à 3,45 % / Taux plein à 5,25 % » ; dialogue social 0,016 % ; assurance chômage 4,00 % et AGS 0,25 % « dans la limite de 192 240 € en 2026 » ; Fnal 0,10 % dans la limite du plafond (moins de 50 salariés) ; formation professionnelle 0,55 % (moins de 11 salariés) ; taxe d'apprentissage 0,59 % + 0,09 % ; accident du travail « Taux notifié par la Carsat ». Part salariale : vieillesse « 0,40 % sur la totalité et 6,90 % dans la limite du plafond » ; CSG imposable 2,40 % et non imposable 6,80 % « sur 98,25 % du salaire brut dans la limite de 192 240 € en 2026 » ; CRDS 0,50 % sur la même base. Concorde avec service-public F2302 (vérifié le 1er janvier 2026) pour la part salariale relevée lors de la vérification précédente : vieillesse 0,40 % et 6,90 %, CSG 9,2 % « dont 2,4 % non déductibles » et CRDS 0,5 % sur 98,25 % du brut jusqu'à 4 PASS, Agirc-Arrco salarial 3,15 % (T1) et 8,64 % (T2), CEG 0,86 % et 1,08 %, CET 0,14 % due seulement au-delà du plafond, Apec 0,024 %. VÉRIFICATION DU 5 DÉCEMBRE 2026 (troisième passe) — acquis : AGIRC-ARRCO, parts patronales — circulaire Agirc-Arrco 2025-16-SG-DRJ du 30 octobre 2025, « Paramètres Agirc-Arrco au 1er janvier 2026 » (https://www.agirc-arrco.fr/storage/CirculaireAgircArrco2025-16sg-drj.pdf) : tranche 1 (≤ 1 PSS) taux de cotisation 7,87 %, part patronale 4,72 %, salariale 3,15 % ; tranche 2 (1 à 8 PSS) 21,59 %, 12,95 %, 8,64 % ; CEG tranche 1 2,15 % (1,29 % / 0,86 %), tranche 2 2,70 % (1,62 % / 1,08 %) ; CET « Tranche 1 (≤ 1 PSS) + Tranche 2 (≥ 1 PSS - ≤ 8 PSS) » 0,35 % (0,21 % / 0,14 %) « si le salaire excède la tranche 1 » ; Apec « Salaires des cadres dans la limite de 4 PSS » 0,06 % (0,036 % / 0,024 %). Recoupé avec le cahier d'aide à la codification DSN Agirc-Arrco CT2026 (décembre 2025, https://www.agirc-arrco.fr/storage/Aide-a-la-codification_AA_CT2026_v1.0-1.pdf) : « sur la tranche entre 0 et 1 PSS : 7,87% (6,20% x 127%) », « sur la tranche entre 1 et 8 PSS : 21,59% (17% x 127%) », répartition « 60 % part employeur, 40 % part salariale » ; CEG et CET « réparties à hauteur de 60 % à la charge de l'employeur et 40 % à la charge du salarié », « CET – 0,35 % du salaire, du premier euro jusqu'à 8 PSS, pour tout salarié dont le salaire excède le plafond » ; Apec « 0.06%, réparti à raison de 0.036% à la charge de l'employeur et 0.024% à la charge du salarié », « sur le salaire brut limité à 4 fois le plafond ». Recalculé : 60 % × 21,59 = 12,954 (publié 12,95) ; 60 % × 2,70 = 1,62 ; 60 % × 0,35 = 0,21 ; 60 % × 0,06 = 0,036. La CET relève du mode « seuil » (seuilPass 1, taux sur toute l'assiette limitée à plafondPass 8). Le président relève de l'Apec en tant que cadre : URSSAF, « Choisir votre statut juridique » (https://www.urssaf.fr/accueil/choisir-forme-juridique/creer-societe.html) : « protection sociale identique à celle d'un salarié classique avec le statut de cadre » ; service-public F36007 (vérifié le 21 février 2026, https://entreprendre.service-public.gouv.fr/vosdroits/F36007) : cotisations « les mêmes que celles d'un salarié cadre, sauf l'assurance chômage ». EXCLUSION DE L'ASSURANCE CHÔMAGE : même page URSSAF, « ils ne relèvent pas du droit du travail et ne cotisent pas à l'assurance chômage » ; F36007 : « le dirigeant n'ayant pas droit à l'assurance chômage, il n'a pas à verser la contribution d'assurance chômage » ; Unédic, « Affiliation au régime d'assurance chômage » (mise à jour le 26 mars 2026, https://www.unedic.org/la-reglementation/fiches-thematiques/affiliation-au-regime-dassurance-chomage) : SAS, « Président Dirigeant désigné par les statuts » : « Affilié, s'il cumule contrat de travail avec mandat social » — l'exclusion vaut donc sans contrat de travail. AGS : service-public F31409 (vérifié le 1er janvier 2026, https://entreprendre.service-public.gouv.fr/vosdroits/F31409) : AGS « fixée à 0,25 % des salaires servant de base au calcul des cotisations d'assurance chômage » ; « Les mandataires sociaux (comme les présidents de SAS) qui n'ont pas la qualité de salarié ne bénéficient pas de l'AGS ». L'exclusion de l'AGS découle de son assiette (celle de l'assurance chômage, dont le président est exclu) ; aucune source lue ne l'écrit en une phrase. MANQUENT TOUJOURS : (1) le taux AT/MP : service-public F33665 (vérifié le 14 octobre 2026) renvoie au taux collectif de l'« arrêté de tarification » annuel et au taux réduit « fonction support » à demander à la Carsat, sans le chiffrer ; l'arrêté du 30 décembre 2025 relatif à la tarification pour 2026 (Légifrance) et ameli.fr répondent 403 (page anti-robots), boss.gouv.fr coupe la connexion : aucun taux n'a pu être lu sur une source officielle ; l'application du taux « fonction support » au président, qui n'est pas salarié, n'est pas non plus établie ; (2) les seuils des taux réduits maladie (7 %) et allocations familiales (3,45 %), exprimés en SMIC et non en PASS. Le barème reste donc non chiffré. Réduction générale : sans objet par hypothèse ; service-public A18448 indique qu'au 1er janvier 2026 la réduction des taux maladie et allocations familiales est supprimée et intégrée à la réduction générale dégressive."
  },
  at_taux_bureau: {
    libelle: "Accidents du travail : taux collectif des fonctions support administratives (hypothèse d'activité de bureau)",
    valeur: { standard: 0.0064, alsaceMoselle: 0.0060 },
    base: "Arrêté du 30 décembre 2025 relatif à la tarification des risques d'accidents du travail et de maladies professionnelles pour l'année 2026 (NOR SFHS2536273A, JORF n° 0306 du 31 décembre 2025, texte n° 101), art. 1er et annexe 1 (code 00.00B), art. 4 et annexe 3 (code 0000B) · CSS art. D. 242-6-11 et D. 242-35",
    doctrine: null,
    source: "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053228984",
    verifieLe: "2026-12-05", statut: "confirme",
    note: "Taux net collectif applicable en 2026 (art. 6 : « Le présent arrêté s'applique aux cotisations dues au titre de l'année 2026 ») à la catégorie « Salariés occupant des fonctions supports de nature administrative dans des entreprises relevant de branches professionnelles autres que celle du BTP » : annexe 1, code 00.00B, « 0,64 % » ; annexe 3 (Haut-Rhin, Bas-Rhin, Moselle), code 0000B, « 0,60 ». Lu sur Légifrance au cours de cette passe (texte ci-dessus, annexes 1 et 3 dans la page) et, indépendamment, par l'utilisateur le même jour sur le même texte. Aucune seconde source distincte n'a pu être ouverte : la page Weblex « Tarif des cotisations d'accidents du travail et maladies professionnelles - autre cas - année 2026 », qui affiche « 00.00B 0,64 » selon un résultat de recherche, n'est pas joignable depuis l'environnement de vérification ; pour comparaison, BTP : 0,71 % (00.00A). HYPOTHÈSE DU SIMULATEUR : ce taux sert à représenter une activité de bureau. Le taux réel d'un président de SAS ou de SASU dépend de l'activité de la société (taux de la catégorie de risque, collectif, mixte ou individuel selon l'effectif) ; l'application du taux « fonctions support » à un président, qui n'est pas salarié, n'est pas établie par les sources lues : service-public F33665 renvoie à une demande auprès de la Carsat. Taux net moyen national 2026 : 2,08 % (art. 2). À revoir chaque année avec le nouvel arrêté."
  },
  apport_cession: {
    libelle: "Apport-cession : quota et délai de réinvestissement",
    valeur: null, base: "CGI art. 150-0 B ter", doctrine: null, source: null,
    verifieLe: null, statut: "a_verifier",
    note: "La LF 2026 a durci le dispositif (quota et délai relevés, engagement de conservation, exclusion de certains remplois) pour les cessions à compter d'une date à confirmer. À vérifier directement dans le texte de loi avant toute publication."
  }
};

/* Helpers -------------------------------------------------------------- */
export const estUtilisable = (k) => P[k] && P[k].statut !== "a_verifier" && P[k].valeur !== null;

export function exiger(k) {
  if (!estUtilisable(k)) {
    throw new Error(`Paramètre « ${k} » non vérifié : calcul refusé.`);
  }
  return P[k].valeur;
}

export const STATUTS = {
  confirme: { label: "Vérifié", classe: "ok" },
  divergence: { label: "Sources divergentes", classe: "warn" },
  a_verifier: { label: "À vérifier", classe: "todo" }
};
