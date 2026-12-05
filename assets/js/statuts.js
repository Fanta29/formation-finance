/* statuts.js — grille de lecture des formes d'entreprise.
   Module pur (aucun DOM, testable en Node), consommé par le simulateur
   « Quelle forme pour créer votre entreprise ? » de outils.js.

   Ce fichier ne contient AUCUN chiffre fiscal ou social : il décrit des
   mécanismes (qui paie quoi, sur quelle base, avec quelle responsabilité).
   Tout ce qui se chiffre passe par calculs.js et params.js.

   La grille est volontairement lisible : chaque critère de la situation
   ajoute ou retire des points à une forme, et produit la phrase qui explique
   pourquoi. Le classement n'est qu'un ordre d'examen ; il ne remplace ni un
   expert-comptable, ni un avocat, ni les réunions d'information des CCI,
   CMA et de l'URSSAF. */

/* --------------------------------------------------- formes comparées --- */
export const FORMES = {
  micro: {
    nom: "Micro-entreprise",
    sous: "Entreprise individuelle au régime micro",
    resume: "Une seule personne, sans société. Le bénéfice imposable est obtenu en appliquant au chiffre d'affaires un abattement forfaitaire ; les cotisations sociales sont proportionnelles aux encaissements.",
    fiscal: "Impôt sur le revenu : chiffre d'affaires diminué d'un abattement forfaitaire pour frais, ou versement libératoire sur option.",
    social: "Travailleur indépendant ; cotisations calculées sur le chiffre d'affaires encaissé.",
    avantages: [
      "Formalités de création et de gestion réduites au minimum.",
      "Pas de chiffre d'affaires, pas de cotisations : aucune charge fixe de démarrage.",
      "Comptabilité limitée à un livre des recettes (et à un registre des achats pour la vente).",
      "Patrimoine personnel séparé, par principe, du patrimoine professionnel.",
      "Peut se cumuler avec un emploi salarié."
    ],
    inconvenients: [
      "Les charges réelles ne sont pas déductibles : seul l'abattement forfaitaire compte, et aucun déficit ne peut être constaté.",
      "Plafonds de chiffre d'affaires : un dépassement durable fait sortir du régime.",
      "Aucun associé possible.",
      "Protection sociale proportionnelle au chiffre d'affaires, donc faible si l'activité l'est.",
      "Tout le résultat forfaitaire est imposé à l'impôt sur le revenu, même ce qui est réinvesti."
    ]
  },

  ei_reel: {
    nom: "Entreprise individuelle au réel",
    sous: "BIC ou BNC au régime réel",
    resume: "Une seule personne, sans société, mais un bénéfice déterminé par une vraie comptabilité : recettes moins charges réelles.",
    fiscal: "Impôt sur le revenu sur le bénéfice réel ; option possible pour l'impôt sur les sociétés.",
    social: "Travailleur indépendant ; cotisations calculées sur le bénéfice.",
    avantages: [
      "Charges réelles et amortissements déductibles.",
      "Un déficit peut, sous conditions, s'imputer sur les autres revenus du foyer.",
      "Ni capital social ni statuts à rédiger.",
      "Patrimoine personnel séparé, par principe, du patrimoine professionnel.",
      "Option possible pour l'impôt sur les sociétés."
    ],
    inconvenients: [
      "Comptabilité complète et obligations déclaratives : un expert-comptable est souvent nécessaire.",
      "Sans option pour l'IS, cotisations et impôt portent sur tout le bénéfice, même celui laissé dans l'entreprise.",
      "Des cotisations minimales restent dues même en l'absence de bénéfice.",
      "Aucun associé possible."
    ]
  },

  eurl: {
    nom: "EURL",
    sous: "SARL à associé unique",
    resume: "Une société à un seul associé, distincte de la personne qui la dirige. Le gérant associé unique relève du régime des travailleurs indépendants.",
    fiscal: "Impôt sur le revenu par défaut lorsque l'associé unique est une personne physique ; option possible pour l'impôt sur les sociétés.",
    social: "Gérant associé unique : travailleur indépendant.",
    avantages: [
      "Responsabilité limitée aux apports (hors cautions personnelles et fautes de gestion).",
      "Choix entre impôt sur le revenu et impôt sur les sociétés.",
      "À revenu égal, les cotisations d'un gérant indépendant coûtent moins que celles d'un dirigeant assimilé salarié.",
      "Cadre légal détaillé et statuts types disponibles.",
      "L'arrivée d'un associé la fait devenir SARL sans changer de forme."
    ],
    inconvenients: [
      "Statuts, dépôt des apports, annonce légale, comptes annuels : création et gestion plus lourdes.",
      "À l'IS, les dividendes du gérant sont soumis aux cotisations sociales au-delà d'une fraction du capital, des primes d'émission et des comptes courants.",
      "Des cotisations minimales restent dues même sans rémunération.",
      "Pas d'assurance chômage ; protection sociale inférieure à celle du régime général."
    ]
  },

  sasu: {
    nom: "SASU",
    sous: "SAS à associé unique",
    resume: "Une société à un seul associé, organisée librement par ses statuts. Le président est assimilé salarié.",
    fiscal: "Impôt sur les sociétés par défaut ; option temporaire pour l'impôt sur le revenu possible sous conditions.",
    social: "Président assimilé salarié : régime général de la sécurité sociale, sans assurance chômage.",
    avantages: [
      "Responsabilité limitée aux apports (hors cautions personnelles et fautes de gestion).",
      "Aucune cotisation sociale tant que le président ne se rémunère pas.",
      "Dividendes non soumis aux cotisations sociales : seulement à la fiscalité des revenus de capitaux.",
      "Protection sociale du régime général, quand il y a rémunération.",
      "L'entrée d'associés ou d'investisseurs la fait devenir SAS sans changer de forme."
    ],
    inconvenients: [
      "Chaque euro de rémunération coûte nettement plus en cotisations que chez un gérant indépendant.",
      "Pas d'assurance chômage pour le président.",
      "Les dividendes n'ouvrent aucun droit à la retraite.",
      "Statuts à rédiger avec soin : la liberté laissée aux associés a pour contrepartie peu de règles par défaut."
    ]
  },

  sarl: {
    nom: "SARL",
    sous: "Société à responsabilité limitée",
    resume: "Une société à plusieurs associés, au cadre légal détaillé. Le statut social du gérant dépend de la part du capital qu'il détient.",
    fiscal: "Impôt sur les sociétés par défaut ; option temporaire pour l'impôt sur le revenu sous conditions, et option durable pour la SARL de famille.",
    social: "Gérant majoritaire : travailleur indépendant. Gérant minoritaire ou égalitaire : assimilé salarié.",
    avantages: [
      "Cadre légal protecteur : règles de majorité fixées par la loi, agrément des nouveaux associés.",
      "Responsabilité limitée aux apports (hors cautions personnelles et fautes de gestion).",
      "Le statut social du gérant se règle par la répartition du capital.",
      "Option pour l'impôt sur le revenu ouverte à la SARL de famille."
    ],
    inconvenients: [
      "Moins de souplesse que la SAS dans l'organisation des pouvoirs.",
      "Cession de parts à un tiers soumise à agrément et à des formalités.",
      "Ni actions de préférence ni BSPCE : mal adaptée à une levée de fonds.",
      "Dividendes du gérant majoritaire soumis aux cotisations sociales au-delà d'une fraction du capital, des primes et des comptes courants."
    ]
  },

  sas: {
    nom: "SAS",
    sous: "Société par actions simplifiée",
    resume: "Une société par actions à plusieurs associés, organisée librement par ses statuts. Le président et les dirigeants rémunérés sont assimilés salariés.",
    fiscal: "Impôt sur les sociétés par défaut ; option temporaire pour l'impôt sur le revenu possible sous conditions.",
    social: "Dirigeants rémunérés assimilés salariés : régime général, sans assurance chômage.",
    avantages: [
      "Grande liberté statutaire : gouvernance, catégories d'actions, clauses d'agrément ou d'inaliénabilité.",
      "Adaptée à l'entrée d'investisseurs : augmentations de capital, actions de préférence, BSPCE sous conditions.",
      "Responsabilité limitée aux apports (hors cautions personnelles et fautes de gestion).",
      "Dividendes non soumis aux cotisations sociales."
    ],
    inconvenients: [
      "Statuts et pacte d'associés à rédiger avec soin : peu de garde-fous légaux par défaut.",
      "Rémunération des dirigeants plus coûteuse en cotisations.",
      "Pas d'assurance chômage pour le président.",
      "Coûts de création et de fonctionnement d'une société (juridique, comptable)."
    ]
  }
};

/* Formes particulières : elles ne sont présentées comme une piste que si la
   situation décrite les appelle (activité, projet coopératif, cotation, envie
   de rester salarié…). Sinon, elles figurent seulement dans la liste finale. */
export const PARTICULIERES = {
  portage: {
    nom: "Portage salarial",
    sous: "Travailler en indépendant sans créer d'entreprise",
    court: "Pas de création d'entreprise : une société de portage facture vos clients et vous verse un salaire, après frais de gestion. Pour des prestations de services relevant d'une expertise.",
    resume: "Vous trouvez vos clients et fixez vos missions, mais c'est une société de portage qui les facture, puis vous verse un salaire après déduction de ses frais de gestion et des cotisations.",
    fiscal: "Salaire, imposé à l'impôt sur le revenu comme tout salaire.",
    social: "Salarié du régime général, assurance chômage comprise.",
    avantages: [
      "Aucune entreprise à créer, aucune comptabilité à tenir.",
      "Protection sociale complète du salarié, y compris l'assurance chômage.",
      "Permet de tester une activité de conseil ou de formation avant de créer une structure."
    ],
    inconvenients: [
      "Frais de gestion de la société de portage, prélevés sur le chiffre d'affaires.",
      "Cotisations salariales et patronales sur l'essentiel du chiffre d'affaires : à chiffre d'affaires égal, le revenu net est plus faible qu'en micro-entreprise.",
      "Réservé à des prestations de services relevant d'une expertise : la vente de marchandises en est exclue.",
      "Rien ne se capitalise dans une structure à vous : ni réserve, ni clientèle cessible."
    ]
  },
  cae: {
    nom: "Coopérative d'activité et d'emploi",
    sous: "CAE — entrepreneur salarié d'une coopérative",
    court: "Vous exercez votre propre activité au sein d'une coopérative qui vous salarie ; ouverte aussi au commerce et à l'artisanat, selon les coopératives.",
    resume: "Vous développez votre propre activité, mais au sein d'une coopérative qui l'héberge : elle facture, tient la comptabilité et vous verse un salaire tiré de votre chiffre d'affaires. Vous avez vocation à en devenir associé.",
    fiscal: "Salaire, imposé à l'impôt sur le revenu comme tout salaire.",
    social: "Entrepreneur salarié : régime général, assurance chômage comprise.",
    avantages: [
      "Statut de salarié sans créer d'entreprise.",
      "Ouverte à des activités variées, commerce et artisanat compris, selon les coopératives.",
      "Gestion mutualisée (facturation, comptabilité, assurances) et accompagnement.",
      "Possibilité de devenir associé et de participer aux décisions de la coopérative."
    ],
    inconvenients: [
      "Contribution prélevée sur le chiffre d'affaires pour financer la coopérative.",
      "Cotisations salariales et patronales sur le revenu versé : à chiffre d'affaires égal, le revenu net est plus faible qu'en micro-entreprise.",
      "Le projet doit être accepté par la coopérative ; toutes n'accueillent pas toutes les activités.",
      "Pas de structure propre à céder le jour où l'activité s'arrête."
    ]
  },
  sel: {
    nom: "Société d'exercice libéral",
    sous: "SELARL, SELAS… — professions libérales réglementées",
    court: "Formes de société propres aux professions libérales réglementées, dont le capital est réservé pour l'essentiel aux professionnels en exercice.",
    resume: "Une société commerciale par sa forme (SELARL, SELAS…), créée pour exercer une profession libérale réglementée. L'essentiel du capital et des droits de vote est réservé aux professionnels en exercice, selon des règles propres à chaque profession.",
    fiscal: "Impôt sur les sociétés, comme la SARL ou la SAS dont elle reprend la forme.",
    social: "Celui de la forme retenue (gérant de SELARL, président de SELAS…), sous réserve des règles propres à la profession.",
    avantages: [
      "Forme prévue pour l'exercice en société d'une profession réglementée.",
      "Existe en version à associé unique.",
      "Permet de laisser une partie du bénéfice dans la société, à l'impôt sur les sociétés."
    ],
    inconvenients: [
      "Ouverture du capital à des non-professionnels très encadrée : peu adaptée à des investisseurs extérieurs.",
      "Règles de constitution et de fonctionnement fixées en partie par l'ordre professionnel.",
      "Coûts de création et de fonctionnement d'une société."
    ]
  },
  scp: {
    nom: "Société civile professionnelle",
    sous: "SCP — exercice en commun d'une profession réglementée",
    court: "Société civile réunissant plusieurs professionnels d'une même profession réglementée pour exercer en commun.",
    resume: "Une société civile qui réunit plusieurs membres d'une même profession libérale réglementée pour exercer en commun.",
    fiscal: "En principe, chaque associé est imposé à l'impôt sur le revenu sur sa part du bénéfice.",
    social: "Chaque associé relève du régime de sa profession.",
    avantages: [
      "Mise en commun des moyens et de la clientèle entre confrères.",
      "Imposition directe des associés : pas de double niveau d'imposition."
    ],
    inconvenients: [
      "Responsabilité des associés non limitée à leurs apports.",
      "Tout le bénéfice est imposé au nom des associés, même s'il reste dans la société.",
      "Forme à confirmer auprès de l'ordre : elle n'est pas ouverte à toutes les professions."
    ]
  },
  scop: {
    nom: "SCOP",
    sous: "Société coopérative et participative",
    court: "SARL, SAS ou SA dont les salariés détiennent la majorité du capital et des voix ; une personne, une voix.",
    resume: "Une SARL, une SAS ou une SA dont les salariés associés détiennent la majorité du capital et des droits de vote, avec la règle « une personne, une voix ».",
    fiscal: "Impôt sur les sociétés ; les bénéfices sont répartis entre salariés, réserves et associés selon des règles propres aux coopératives.",
    social: "Les associés qui travaillent dans la société, dirigeants compris, sont en principe salariés.",
    avantages: [
      "Gouvernance démocratique : le pouvoir ne dépend pas du capital détenu.",
      "Réserves impartageables qui renforcent durablement les fonds propres.",
      "Accompagnement possible par le réseau des SCOP.",
      "Variante, la SCIC (société coopérative d'intérêt collectif) associe aussi clients, bénévoles ou collectivités, et pas seulement les salariés."
    ],
    inconvenients: [
      "Rémunération du capital limitée, parts remboursées sans plus-value : peu attractive pour un investisseur.",
      "Suppose plusieurs associés salariés et un projet collectif réel.",
      "Contrôle périodique du respect des règles coopératives (révision coopérative)."
    ]
  },
  sa: {
    nom: "SA",
    sous: "Société anonyme",
    court: "Société par actions à la gouvernance fixée par la loi, seule forme courante permettant d'offrir ses titres au public.",
    resume: "Une société par actions dont la gouvernance est fixée par la loi : conseil d'administration, ou directoire et conseil de surveillance.",
    fiscal: "Impôt sur les sociétés.",
    social: "Président du conseil et directeur général rémunérés : assimilés salariés.",
    avantages: [
      "Peut offrir ses titres au public et être cotée en bourse, ce que la SAS ne peut pas faire.",
      "Gouvernance encadrée, lisible pour des actionnaires nombreux.",
      "Responsabilité des actionnaires limitée à leurs apports."
    ],
    inconvenients: [
      "Capital minimal légal plus élevé que pour les autres sociétés, et nombre minimal d'actionnaires.",
      "Fonctionnement lourd : conseil, assemblées, formalisme.",
      "Peu de souplesse dans l'organisation des pouvoirs, comparée à la SAS."
    ]
  },
  sci: {
    nom: "SCI",
    sous: "Société civile immobilière",
    court: "Société civile qui détient et gère un patrimoine immobilier ; ne peut pas exercer d'activité commerciale.",
    resume: "Une société civile qui détient et gère un ou plusieurs biens immobiliers, le plus souvent loués nus ou occupés par les associés.",
    fiscal: "Par défaut, chaque associé est imposé sur sa part des loyers, dans la catégorie des revenus fonciers ; option possible pour l'impôt sur les sociétés, aux conséquences lourdes et difficilement réversibles.",
    social: "Pas de cotisations sociales d'activité ; les revenus fonciers supportent les prélèvements sociaux.",
    avantages: [
      "Détention à plusieurs sans les contraintes de l'indivision.",
      "Transmission progressive possible par donation de parts.",
      "Règles de gestion et de décision fixées par les statuts."
    ],
    inconvenients: [
      "Responsabilité des associés non limitée à leurs apports, à proportion de leurs parts.",
      "Formalités, comptabilité et assemblées annuelles.",
      "Une activité commerciale, location meublée habituelle comprise, peut faire basculer la société à l'impôt sur les sociétés."
    ]
  },
  association: {
    nom: "Association",
    sous: "Association « loi de 1901 »",
    court: "Groupement à but non lucratif : ne convient pas à un projet destiné à enrichir ses membres.",
    resume: "Un groupement de personnes qui mettent en commun leurs activités dans un but autre que le partage de bénéfices.",
    fiscal: "En principe hors impôts commerciaux si sa gestion est désintéressée et ses activités lucratives accessoires ; sinon, impôt sur les sociétés, TVA et cotisation foncière.",
    social: "Dirigeants en principe bénévoles ; salariés au régime général.",
    avantages: [
      "Création simple, par déclaration.",
      "Peut recevoir cotisations, dons et subventions.",
      "Les dons à une association d'intérêt général ouvrent droit, sous conditions, à une réduction d'impôt pour le donateur."
    ],
    inconvenients: [
      "Aucun partage des bénéfices ni du patrimoine entre les membres.",
      "Rémunération des dirigeants très encadrée, sous peine de perdre le caractère désintéressé de la gestion.",
      "Suppose plusieurs membres fondateurs."
    ]
  },
  agricole: {
    nom: "Exploitation agricole",
    sous: "Entreprise individuelle agricole, EARL, GAEC, SCEA…",
    court: "Formes propres à l'agriculture, avec un régime fiscal (bénéfices agricoles) et social (MSA) spécifiques.",
    resume: "L'activité agricole a ses formes et ses régimes propres : bénéfices agricoles pour l'impôt, Mutualité sociale agricole pour la protection sociale.",
    fiscal: "Bénéfices agricoles, au régime micro-BA ou au réel ; les sociétés agricoles sont en principe imposées au nom de leurs associés, avec option possible pour l'impôt sur les sociétés.",
    social: "Exploitants affiliés à la Mutualité sociale agricole (MSA).",
    avantages: [
      "Formes conçues pour l'exploitation agricole, seul ou à plusieurs (EARL, GAEC, SCEA).",
      "Accompagnement à l'installation par les chambres d'agriculture."
    ],
    inconvenients: [
      "Régimes fiscaux et sociaux spécifiques, que ce simulateur ne détaille pas.",
      "Conditions d'accès propres à chaque forme et à chaque aide à l'installation."
    ]
  }
};

/* Formes jamais proposées par le simulateur : rien dans le questionnaire ne
   permet de dire qu'elles seraient un bon choix. */
export const AUTRES_FORMES = [
  ["SNC", "Société en nom collectif : associés commerçants, responsables indéfiniment et solidairement des dettes de la société. Choisie pour des raisons précises (confidentialité, reprise d'une activité déjà exercée sous cette forme) qu'un questionnaire ne peut pas détecter."]
];

/* -------------------------------------------------------- l'orientation --- */
const VERDICTS = {
  priorite:     { rang: 0, label: "À examiner en priorité" },
  envisageable: { rang: 1, label: "Envisageable" },
  moins:        { rang: 2, label: "Moins adaptée" },
  exclue:       { rang: 3, label: "Ne convient pas" }
};

/**
 * Classe les formes selon la situation décrite.
 * @param {object} s  situation :
 *   activite      "vente" | "services" | "bnc" | "reglementee"
 *                 | "agricole" | "immobilier" | "nonlucratif"
 *   associes      true si plusieurs fondateurs
 *   investisseurs true si une entrée d'investisseurs est envisagée
 *   reserve       true si une partie des bénéfices doit rester dans l'entreprise
 *   are           true si le créateur perçoit l'allocation chômage (ARE)
 *   protection    true si une protection sociale étendue est prioritaire
 *   investit      true si l'activité demande investissements, stocks ou emprunts
 *   complement    true si l'activité complète un emploi salarié
 *   tmiHaute      true si le taux marginal du foyer dépasse le taux réduit de l'IS
 *   besoinNet     true si le revenu attendu dépasse le bénéfice prévu
 *   salarie       true si le créateur préfère garder un statut de salarié
 *   coop          true si les salariés doivent détenir la majorité du capital
 *   public        true si le projet vise de nombreux actionnaires ou une cotation
 * @param {object} m  résultat de microEntreprise() — seuls ses champs non nuls
 *                    sont exploités (paramètres vérifiés).
 */
export function orienter(s, m = {}) {
  const res = Object.fromEntries(Object.keys(FORMES).map(k => [k, { cle: k, score: 0, pour: [], contre: [], exclue: null }]));
  const plus = (cles, n, txt) => cles.forEach(k => { res[k].score += n; res[k].pour.push(txt); });
  const moins = (cles, n, txt) => cles.forEach(k => { res[k].score -= n; res[k].contre.push(txt); });
  const exclure = (cles, txt) => cles.forEach(k => { res[k].exclue = res[k].exclue || txt; });

  const SEUL = ["micro", "ei_reel", "eurl", "sasu"];
  const PLUSIEURS = ["sarl", "sas"];
  const IS = ["eurl", "sasu", "sarl", "sas"];          // IS de droit ou sur option
  const ASSIMILES = ["sasu", "sas"];
  const INDEPENDANTS = ["micro", "ei_reel", "eurl"];

  /* 1. Seul ou à plusieurs : le seul critère qui exclut d'emblée. */
  if (s.associes) {
    exclure(["micro", "ei_reel"], "Une entreprise individuelle n'a qu'un seul titulaire : elle ne peut pas accueillir d'associés.");
    exclure(["eurl"], "Forme à associé unique : à plusieurs fondateurs, c'est une SARL.");
    exclure(["sasu"], "Forme à associé unique : à plusieurs fondateurs, c'est une SAS.");
  } else {
    exclure(["sarl"], "Une SARL constituée par une seule personne est une EURL : voir cette forme.");
    exclure(["sas"], "Une SAS constituée par une seule personne est une SASU : voir cette forme.");
  }

  /* 2. Plafonds du régime micro — seulement si le paramètre est vérifié. */
  if (m.depasseSeuil === true) {
    exclure(["micro"], "Le chiffre d'affaires prévu en régime de croisière dépasse le plafond du régime micro pour votre catégorie : un dépassement deux années de suite fait basculer au régime réel.");
  }
  if (m.reelPlusFavorable === true) {
    moins(["micro"], 2, "Vos charges dépassent l'abattement forfaitaire : le régime micro vous ferait payer sur un bénéfice supérieur au bénéfice réel.");
    plus(["ei_reel"], 2, "Vos charges dépassent l'abattement forfaitaire du régime micro : le régime réel les déduit pour leur montant exact.");
  } else if (m.reelPlusFavorable === false) {
    plus(["micro"], 1, "Vos charges restent inférieures à l'abattement forfaitaire : le régime micro ne vous pénalise pas sur ce point.");
  }

  /* 3. Investisseurs. */
  if (s.investisseurs) {
    plus(["sas"], 3, "La SAS est la forme habituelle d'une levée de fonds : actions de préférence, BSPCE, pacte d'associés.");
    plus(["sasu"], 2, "La SASU devient SAS à l'entrée d'un investisseur, sans changer de forme.");
    moins(["sarl", "eurl"], 2, "Parts sociales cessibles sous agrément, ni actions de préférence ni BSPCE : la levée de fonds y est malcommode.");
    moins(["micro", "ei_reel"], 3, "Une entreprise individuelle n'a pas de capital à ouvrir à un investisseur.");
  }

  /* 4. Bénéfices laissés dans l'entreprise. */
  if (s.reserve) {
    plus(IS, 2, "À l'impôt sur les sociétés, le bénéfice laissé dans l'entreprise ne supporte que l'IS, pas l'impôt sur le revenu du dirigeant.");
    moins(["micro"], 2, "En micro, tout le résultat forfaitaire est imposé à votre nom, même ce que vous réinvestissez.");
    moins(["ei_reel"], 1, "Sans option pour l'IS, le bénéfice réinvesti est imposé et soumis à cotisations comme s'il était prélevé ; l'option reste possible.");
  }

  /* 5. Taux marginal du foyer. */
  if (s.tmiHaute) {
    moins(["micro", "ei_reel"], 1, "Le bénéfice s'ajoute à vos autres revenus et serait taxé à votre taux marginal, supérieur au taux réduit de l'impôt sur les sociétés.");
    plus(["sasu", "sas", "sarl"], 1, "L'impôt sur les sociétés découple l'imposition du bénéfice de votre taux marginal personnel.");
    res.micro.contre.push("Le versement libératoire est réservé aux foyers dont le revenu par part ne dépasse pas la deuxième tranche du barème : avec un taux marginal plus élevé, il est probablement hors d'atteinte (la condition s'apprécie sur le revenu fiscal de référence de l'avant-dernière année).");
  }

  /* 6. Allocation chômage. */
  if (s.are) {
    plus(ASSIMILES, 1, "Un président qui ne se rémunère pas n'a pas de revenu d'activité à déclarer et ne paie aucune cotisation : c'est la situation la plus simple pour conserver l'ARE, à confirmer auprès de France Travail.");
    res.eurl.contre.push("Un gérant d'EURL à l'IS qui ne se rémunère pas n'a pas de revenu d'activité, mais reste redevable de cotisations minimales ; à l'IR, tout le bénéfice compte comme revenu.");
    ["micro", "ei_reel"].forEach(k => res[k].contre.push("Les revenus de l'activité réduisent l'ARE versée, selon les règles de France Travail."));
  }

  /* 7. Protection sociale. */
  if (s.protection) {
    plus(ASSIMILES, 2, "Dirigeant assimilé salarié : régime général, avec retraite complémentaire et prévoyance du salarié (hors assurance chômage).");
    plus(["sarl"], 1, "Un gérant minoritaire ou égalitaire de SARL relève aussi du régime général.");
    moins(["eurl", "ei_reel"], 1, "Protection sociale d'indépendant, moins étendue que celle du régime général.");
    if (s.complement) res.micro.contre.push("Droits sociaux proportionnels au chiffre d'affaires ; votre emploi salarié vous assure par ailleurs la protection du régime général.");
    else moins(["micro"], 2, "Droits sociaux proportionnels au chiffre d'affaires : faibles si l'activité l'est.");
  }

  /* 8. Investissements, stocks, emprunts. */
  if (s.investit) {
    moins(["micro"], 2, "Achats d'équipement et amortissements ne sont pas déductibles en micro : seul l'abattement forfaitaire compte.");
    plus(["ei_reel"], 1, "Au réel, investissements amortis et intérêts d'emprunt viennent en déduction du bénéfice.");
    plus(IS, 1, "Responsabilité limitée aux apports — même si une banque demandera souvent une caution personnelle au dirigeant.");
  }

  /* 9. Activité d'appoint. */
  if (s.complement) {
    plus(["micro"], 3, "Conçue pour démarrer ou exercer une activité d'appoint : aucune charge fixe, aucune cotisation sans chiffre d'affaires.");
    res.micro.contre.push("Vérifiez votre contrat de travail (clause d'exclusivité, obligation de loyauté envers l'employeur) ; un agent public relève de règles de cumul propres.");
    moins(IS, 1, "Une société a des coûts fixes (comptabilité, comptes annuels, formalités) lourds pour une activité d'appoint.");
  }

  /* 10. Revenu attendu supérieur au bénéfice. */
  if (s.besoinNet) {
    SEUL.concat(PLUSIEURS).forEach(k => res[k].contre.push("Le revenu que vous attendez dépasse le bénéfice prévu, avant même cotisations et impôts : le projet est à reprendre quel que soit le statut."));
  }

  /* 11. Activités et projets qui appellent une forme particulière. Une forme
         particulière n'apparaît que si elle est « active » ; elle a alors ses
         propres raisons, comme les formes générales. */
  const sp = Object.fromEntries(Object.keys(PARTICULIERES).map(k => [k, { cle: k, score: 0, pour: [], contre: [], exclue: null, actif: false }]));
  const act = (k, n, txt) => { sp[k].actif = true; if (txt) { sp[k].score += n; sp[k].pour.push(txt); } };
  const contre = (k, n, txt) => { sp[k].score -= n; sp[k].contre.push(txt); };
  const ecarter = (k, txt) => { sp[k].actif = true; sp[k].exclue = sp[k].exclue || txt; };
  const TOUTES = SEUL.concat(PLUSIEURS);

  if (s.salarie && ["vente", "services", "bnc", "reglementee"].includes(s.activite)) {
    if (s.associes) ecarter("cae", "Une CAE accueille chaque entrepreneur pour sa propre activité : un projet à plusieurs fondateurs relève d'une société, éventuellement coopérative (SCOP).");
    else {
      act("cae", s.activite === "vente" ? 3 : 2, s.activite === "vente"
        ? "Vous gardez un statut de salarié pour une activité de vente : la coopérative d'activité et d'emploi le permet, là où le portage ne le permet pas."
        : "Vous gardez un statut de salarié tout en développant votre propre activité, avec une gestion mutualisée.");
      if (s.protection) act("cae", 1, "Protection sociale complète du salarié, assurance chômage comprise.");
      if (s.reserve) contre("cae", 1, "Rien ne reste dans une structure à vous : le chiffre d'affaires finance votre salaire et la coopérative.");
      if (s.activite === "reglementee") contre("cae", 2, "Une profession réglementée s'exerce dans les formes prévues par son ordre : vérifiez qu'une CAE vous est ouverte.");
    }
  }

  if (s.salarie) {
    if (s.activite === "vente") {
      ecarter("portage", "Le portage salarial concerne des prestations de services : la vente de marchandises en est exclue. Voir plutôt la coopérative d'activité et d'emploi.");
    } else if (s.associes) {
      ecarter("portage", "Le portage salarial est une relation individuelle entre un consultant et la société de portage : il ne permet pas de s'associer.");
    } else {
      act("portage", 3, "Vous gardez un statut de salarié sans créer d'entreprise : c'est l'objet même du portage salarial.");
      if (s.protection) act("portage", 1, "Protection sociale complète du salarié, assurance chômage comprise.");
      if (s.investit) contre("portage", 2, "Une activité qui exige investissements, stock ou emprunt se prête mal au portage : vous n'avez pas de structure pour les porter.");
      if (s.reserve) contre("portage", 1, "Rien ne reste dans une structure à vous : tout est versé sous forme de salaire.");
      if (s.activite === "reglementee") contre("portage", 2, "Une profession réglementée s'exerce dans les formes prévues par son ordre : le portage n'y est en général pas ouvert.");
    }
  }

  if (s.activite === "reglementee") {
    act("sel", 3, "Forme prévue pour exercer en société une profession libérale réglementée.");
    if (s.investisseurs) contre("sel", 2, "Le capital est réservé pour l'essentiel aux professionnels en exercice : l'entrée d'investisseurs extérieurs est très encadrée.");
    if (s.reserve) act("sel", 1, "À l'impôt sur les sociétés, le bénéfice laissé dans la société ne supporte que l'IS.");
    if (s.associes) {
      act("scp", 1, "Vous êtes plusieurs professionnels : la SCP organise l'exercice en commun.");
      if (s.reserve) contre("scp", 1, "Le bénéfice est imposé au nom des associés, même s'il reste dans la société.");
    }
    moins(["eurl", "sasu", "sarl", "sas"], 3, "Pour une profession réglementée, l'exercice en société passe en général par une société d'exercice libéral (SELARL, SELAS…), la version « libérale » de cette forme : voir cette carte.");
  }

  if (s.coop) {
    if (!s.associes) ecarter("scop", "Une SCOP suppose plusieurs associés salariés.");
    else {
      act("scop", 3, "Projet où les salariés détiennent la majorité du capital et des voix : c'est la définition de la SCOP.");
      if (s.investisseurs) contre("scop", 2, "Le capital y est peu rémunéré et cédé sans plus-value : un investisseur extérieur y trouve peu d'intérêt.");
    }
  }

  if (s.public) {
    if (!s.associes) ecarter("sa", "Une SA suppose plusieurs actionnaires.");
    else {
      act("sa", 3, "Offrir ses titres au public ou viser une cotation suppose une SA.");
      moins(["sas"], 2, "La SAS ne peut pas offrir ses titres au public : une cotation suppose de la transformer en SA.");
    }
  }

  if (s.activite === "immobilier") {
    if (!s.associes) ecarter("sci", "Une société civile suppose plusieurs associés ; seul, on détient en général le bien en direct, dans la catégorie des revenus fonciers.");
    else act("sci", 3, "Détenir et louer un bien à plusieurs : c'est l'usage le plus courant de la SCI.");
    exclure(["micro", "ei_reel"], "La location nue n'est pas une activité commerciale ou libérale : les loyers sont des revenus fonciers, hors du régime micro des entreprises et des bénéfices industriels et commerciaux.");
    moins(["eurl", "sasu", "sarl", "sas"], 2, "Une société commerciale peut détenir l'immeuble, mais à l'impôt sur les sociétés : la plus-value de revente y est taxée sans abattement pour durée de détention.");
  }

  if (s.activite === "nonlucratif") {
    act("association", 3, "Le projet ne vise pas à partager des bénéfices : c'est l'objet de l'association.");
    if (!s.associes) contre("association", 1, "Une association suppose plusieurs membres fondateurs : il vous faudra au moins un cofondateur.");
    moins(TOUTES, 2, "Une entreprise ou une société a pour but de dégager des bénéfices pour son ou ses titulaires : ce n'est pas l'objet du projet décrit.");
  }

  if (s.activite === "agricole") {
    act("agricole", 3, "L'activité agricole relève de formes et de régimes qui lui sont propres.");
    exclure(["micro"], "L'activité agricole relève des bénéfices agricoles : le régime micro des BIC et des BNC ne s'y applique pas (il existe un régime micro propre, le micro-BA).");
    moins(["ei_reel", "eurl", "sasu", "sarl", "sas"], 2, "Forme générale possible, mais l'activité agricole relève de règles propres (bénéfices agricoles, MSA) que cette comparaison ne traite pas.");
  }

  const verdict = r => r.exclue ? "exclue" : r.score >= 3 ? "priorite" : r.score >= 0 ? "envisageable" : "moins";
  const generales = Object.values(res).map(r => ({ ...r, ...FORMES[r.cle] }));
  const particulieres = Object.values(sp).filter(r => r.actif)
    .map(r => ({ ...r, ...PARTICULIERES[r.cle], particuliere: true }));
  return generales.concat(particulieres).map(r => {
    const v = verdict(r);
    return { ...r, verdict: v, verdictLabel: VERDICTS[v].label };
  }).sort((a, b) => VERDICTS[a.verdict].rang - VERDICTS[b.verdict].rang || b.score - a.score);
}

/** Formes particulières que la situation n'a pas fait apparaître, avec AUTRES_FORMES :
    ce qui reste à mentionner en fin de résultat. */
export function nonRetenues(liste) {
  const vues = new Set(liste.map(f => f.cle));
  return Object.entries(PARTICULIERES).filter(([k]) => !vues.has(k))
    .map(([, f]) => [f.nom, f.court]).concat(AUTRES_FORMES);
}
