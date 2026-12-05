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

/* Formes qui existent mais ne sont pas classées : elles répondent à des
   situations particulières que le questionnaire ne cherche pas à détecter. */
export const AUTRES_FORMES = [
  ["Portage salarial", "Pas de création d'entreprise : une société de portage facture vos clients et vous verse un salaire, après frais de gestion. Concerne surtout les prestations intellectuelles (conseil, formation…)."],
  ["SNC", "Société en nom collectif : associés commerçants, responsables indéfiniment et solidairement des dettes de la société. Rare pour une création."],
  ["SA", "Société anonyme : gouvernance réglementée (conseil d'administration ou directoire), capital minimal plus élevé ; pensée pour des projets d'envergure."],
  ["SEL, SCP", "Formes propres aux professions libérales réglementées (avocats, professions de santé, experts-comptables…), encadrées par chaque ordre."],
  ["SCOP", "Société coopérative dont les salariés détiennent la majorité du capital et des voix."],
  ["SCI", "Société civile immobilière : détention et gestion d'un patrimoine immobilier, pas d'activité commerciale."],
  ["Association", "Activité non lucrative, gestion désintéressée : ne convient pas à un projet destiné à enrichir ses membres."],
  ["EARL, GAEC…", "Formes agricoles, avec un régime fiscal et social propre au secteur."]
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
 *   associes      true si plusieurs fondateurs
 *   investisseurs true si une entrée d'investisseurs est envisagée
 *   reserve       true si une partie des bénéfices doit rester dans l'entreprise
 *   are           true si le créateur perçoit l'allocation chômage (ARE)
 *   protection    true si une protection sociale étendue est prioritaire
 *   investit      true si l'activité demande investissements, stocks ou emprunts
 *   complement    true si l'activité complète un emploi salarié
 *   tmiHaute      true si le taux marginal du foyer dépasse le taux réduit de l'IS
 *   besoinNet     true si le revenu attendu dépasse le bénéfice prévu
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
    exclure(["micro"], "Le chiffre d'affaires prévu dépasse le plafond du régime micro pour votre catégorie d'activité.");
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
  }

  /* 6. Allocation chômage. */
  if (s.are) {
    plus(ASSIMILES, 1, "Un président qui ne se rémunère pas ne déclare pas de revenu d'activité et ne paie aucune cotisation ; l'effet sur l'ARE se vérifie auprès de France Travail.");
    INDEPENDANTS.forEach(k => res[k].contre.push("Les revenus d'activité d'un indépendant réduisent l'ARE versée, selon les règles de France Travail."));
  }

  /* 7. Protection sociale. */
  if (s.protection) {
    plus(ASSIMILES, 2, "Dirigeant assimilé salarié : régime général, avec retraite complémentaire et prévoyance du salarié (hors assurance chômage).");
    plus(["sarl"], 1, "Un gérant minoritaire ou égalitaire de SARL relève aussi du régime général.");
    moins(["eurl", "ei_reel"], 1, "Protection sociale d'indépendant, moins étendue que celle du régime général.");
    moins(["micro"], 2, "Droits sociaux proportionnels au chiffre d'affaires : faibles si l'activité l'est.");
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
    moins(IS, 1, "Une société a des coûts fixes (comptabilité, comptes annuels, formalités) lourds pour une activité d'appoint.");
  }

  /* 10. Revenu attendu supérieur au bénéfice. */
  if (s.besoinNet) {
    SEUL.concat(PLUSIEURS).forEach(k => res[k].contre.push("Le revenu que vous attendez dépasse le bénéfice prévu, avant même cotisations et impôts : le projet est à reprendre quel que soit le statut."));
  }

  return Object.values(res).map(r => {
    const v = r.exclue ? "exclue" : r.score >= 3 ? "priorite" : r.score >= 0 ? "envisageable" : "moins";
    return { ...r, ...FORMES[r.cle], verdict: v, verdictLabel: VERDICTS[v].label };
  }).sort((a, b) => VERDICTS[a.verdict].rang - VERDICTS[b.verdict].rang || b.score - a.score);
}
