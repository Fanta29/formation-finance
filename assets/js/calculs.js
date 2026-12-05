/* calculs.js — moteur de calcul pur (aucun DOM, testable en Node).
   Tous les paramètres proviennent de params.js : aucun chiffre en dur ici. */
import { P, exiger, estUtilisable } from "./params.js";

/* ------------------------------------------------------------------ IR --- */

/** Impôt résultant du barème pour un quotient donné, multiplié par les parts. */
export function baremeIR(quotient, parts) {
  const tranches = exiger("ir_bareme");
  let impot = 0, bas = 0;
  for (const t of tranches) {
    if (quotient <= bas) break;
    const haut = Math.min(quotient, t.jusqua);
    impot += (haut - bas) * t.taux;
    bas = t.jusqua;
  }
  return impot * parts;
}

/** Taux marginal atteint par le quotient. */
export function tmi(quotient) {
  const tranches = exiger("ir_bareme");
  let bas = 0;
  for (const t of tranches) {
    if (quotient <= t.jusqua) return t.taux;
    bas = t.jusqua;
  }
  return tranches[tranches.length - 1].taux;
}

/** Nombre de parts — cas généraux uniquement (CGI art. 194 I). */
export function parts({ couple, enfants }) {
  const v = exiger("ir_parts");
  const base = couple ? v.couple : v.celibataire;
  const premiers = Math.min(enfants, 2);              // « deux premiers enfants »
  const maj = premiers * v.deuxPremiersEnfants + Math.max(0, enfants - 2) * v.aPartirDuTroisieme;
  return { base, total: base + maj, demiPartsSupp: maj * 2 };
}

/**
 * Impôt sur le revenu : barème, plafonnement du quotient familial, décote.
 * @param {number} rni    revenu net imposable du foyer
 * @param {boolean} couple
 * @param {number} enfants nombre d'enfants à charge exclusive
 */
export function impotRevenu(rni, couple, enfants) {
  const pl = exiger("ir_plafond_qf_demi_part");
  const d = exiger("ir_decote");
  const pa = parts({ couple, enfants });

  const impotAvecParts = baremeIR(rni / pa.total, pa.total);
  const impotSansEnfants = baremeIR(rni / pa.base, pa.base);
  const avantage = impotSansEnfants - impotAvecParts;
  const plafond = pl * pa.demiPartsSupp;
  const plafonne = pa.demiPartsSupp > 0 && avantage > plafond;
  const impotBrut = plafonne ? impotSansEnfants - plafond : impotAvecParts;

  const seuil = couple ? d.seuilCouple : d.seuilCelibataire;
  const forfait = couple ? d.forfaitCouple : d.forfaitCelibataire;
  const decote = impotBrut < seuil ? Math.max(0, forfait - d.taux * impotBrut) : 0;
  const net = Math.max(0, impotBrut - decote);

  return {
    parts: pa.total, quotient: rni / pa.total,
    impotAvecParts, impotSansEnfants, avantage, plafond, plafonne,
    impotBrut, decote, net,
    tmi: tmi(rni / pa.total),
    tauxMoyen: rni > 0 ? net / rni : 0
  };
}

/* -------------------------------------------------------- Dividendes --- */

/**
 * Compare PFU et option pour le barème sur un dividende brut.
 * @param {number} brut     dividende brut perçu
 * @param {number} tauxMarginal TMI du foyer (0,11 / 0,30 / 0,41 / 0,45…)
 */
export function dividendes(brut, tauxMarginal) {
  const ir = exiger("pfu_part_ir");
  const ps = exiger("ps_taux_standard");
  const ab = exiger("dividendes_abattement");
  const csgD = exiger("csg_deductible");

  const psDus = brut * ps;                       // identiques dans les deux cas
  const pfuIR = brut * ir;
  const pfuTotal = pfuIR + psDus;

  const baseBareme = brut * (1 - ab);
  const baremeIRDu = baseBareme * tauxMarginal;
  const economieCsg = brut * csgD * tauxMarginal; // gain d'IR de l'année suivante
  const baremeTotal = baremeIRDu + psDus - economieCsg;

  return {
    ps: psDus,
    pfu: { ir: pfuIR, total: pfuTotal, taux: pfuTotal / brut, net: brut - pfuTotal },
    bareme: {
      base: baseBareme, ir: baremeIRDu, economieCsg,
      total: baremeTotal, taux: baremeTotal / brut, net: brut - baremeTotal
    },
    gagnant: baremeTotal < pfuTotal ? "bareme" : "pfu",
    ecart: Math.abs(pfuTotal - baremeTotal)
  };
}

/* ------------------------------------------ Plus-value immobilière --- */

export function abattementIR(annees) {
  const a = exiger("pvimmo_abattement_ir");
  if (annees < a.debutAnnee) return 0;
  if (annees >= a.exonerationA) return 1;
  // taux courant de debutAnnee à anneeFinale − 1, taux final l'année anneeFinale
  const courant = (Math.min(annees, a.anneeFinale - 1) - (a.debutAnnee - 1)) * a.tauxCourant;
  return annees >= a.anneeFinale ? courant + a.tauxFinal : courant;
}

export function abattementPS(annees) {
  const a = exiger("pvimmo_abattement_ps");
  if (annees < a.debutAnnee) return 0;
  if (annees >= a.exonerationA) return 1;
  let t = (Math.min(annees, a.anneeIntermediaire - 1) - (a.debutAnnee - 1)) * a.tauxCourant;
  if (annees >= a.anneeIntermediaire) t += a.tauxIntermediaire;
  if (annees > a.anneeIntermediaire) t += (annees - a.anneeIntermediaire) * a.tauxFinal;
  return Math.min(t, 1);
}

/**
 * Plus-value immobilière des particuliers.
 * @param {object} o prixCession, fraisVente, prixAcquisition, fraisAcquisition
 *                   (null => forfait légal), travaux (null => forfait légal si éligible),
 *                   annees, bati
 */
export function plusValueImmo(o) {
  const tauxIR = exiger("pvimmo_taux_ir");
  const tauxPS = exiger("ps_taux_maintenu");
  const fFrais = exiger("pvimmo_forfait_frais_acquisition");
  const fTrav = exiger("pvimmo_forfait_travaux");

  const cession = o.prixCession - (o.fraisVente || 0);
  const frais = o.fraisAcquisition == null ? o.prixAcquisition * fFrais : o.fraisAcquisition;
  const eligibleForfaitTravaux = o.bati && o.annees > exiger("pvimmo_forfait_travaux_duree");
  const travaux = o.travaux == null
    ? (eligibleForfaitTravaux ? o.prixAcquisition * fTrav : 0)
    : o.travaux;
  const acquisition = o.prixAcquisition + frais + travaux;

  const brute = cession - acquisition;
  if (brute <= 0) {
    return { brute, nulle: true, frais, travaux, acquisition, cession };
  }
  const abIR = abattementIR(o.annees), abPS = abattementPS(o.annees);
  const netteIR = brute * (1 - abIR);
  const nettePS = brute * (1 - abPS);
  const impotIR = netteIR * tauxIR;
  const impotPS = nettePS * tauxPS;

  return {
    cession, frais, travaux, acquisition, brute,
    abIR, abPS, netteIR, nettePS, impotIR, impotPS,
    total: impotIR + impotPS,
    tauxEffectif: brute > 0 ? (impotIR + impotPS) / brute : 0,
    // null tant que le seuil n'est pas vérifié : l'interface le dit sans chiffre
    surtaxeApplicable: estUtilisable("pvimmo_surtaxe_seuil") ? netteIR > exiger("pvimmo_surtaxe_seuil") : null,
    forfaitTravauxApplique: o.travaux == null && eligibleForfaitTravaux,
    forfaitFraisApplique: o.fraisAcquisition == null
  };
}

/* ------------------------------------------------- Choix du statut --- */

/**
 * Impôt sur les sociétés d'une PME : taux réduit jusqu'au plafond de bénéfice,
 * taux normal au-delà. Les conditions du taux réduit (chiffre d'affaires,
 * capital libéré, détention par des personnes physiques) sont supposées
 * remplies : c'est à l'interface de le dire.
 */
export function impotSocietes(benefice) {
  const normal = exiger("is_taux_normal");
  const reduit = exiger("is_taux_reduit");
  const b = Math.max(0, benefice);
  const partReduite = Math.min(b, reduit.plafondBenefice);
  const partNormale = b - partReduite;
  const impot = partReduite * reduit.taux + partNormale * normal;
  return { benefice: b, partReduite, partNormale, impot, tauxMoyen: b > 0 ? impot / b : 0 };
}

/**
 * Société à l'IS dont l'associé se paie uniquement en dividendes, au PFU.
 * Cherche le dividende brut qui laisse `netSouhaite` en poche, dans la limite
 * du bénéfice après IS. Ne traite ni la réserve légale, ni les cotisations
 * sociales qui frappent une partie des dividendes d'un gérant majoritaire de
 * SARL ou d'EURL : le cas visé est celui d'une SAS ou d'une SASU.
 */
export function societeDividendes(benefice, netSouhaite) {
  const is = impotSocietes(benefice);
  const pfu = exiger("pfu_global").standard;
  const distribuable = is.benefice - is.impot;
  const brutNecessaire = Math.max(0, netSouhaite) / (1 - pfu);
  const brut = Math.min(brutNecessaire, distribuable);
  return {
    ...is, pfu, distribuable, brutNecessaire, brut,
    prelevement: brut * pfu,
    net: brut * (1 - pfu),
    reserve: distribuable - brut,
    suffisant: brutNecessaire <= distribuable + 0.005
  };
}

/**
 * Régime micro : ce qui peut être chiffré avec les paramètres déjà vérifiés.
 * Chaque bloc n'est calculé que si son paramètre est utilisable ; sinon la
 * valeur reste `null` et l'interface affiche « non chiffré ». Le jour où un
 * paramètre est confirmé dans params.js, le chiffrage apparaît sans autre
 * modification.
 * @param {"vente"|"services"|"bnc"} categorie
 */
export function microEntreprise(categorie, ca, charges) {
  const v = cle => estUtilisable(cle) ? exiger(cle)[categorie] ?? null : null;
  const seuil = v("micro_seuils_ca");
  const abattement = v("micro_abattements");
  const tauxCotis = v("micro_taux_cotisations");
  const tauxVL = v("micro_versement_liberatoire");
  const seuilTva = v("tva_franchise_seuils");
  return {
    categorie, ca, charges,
    tauxCharges: ca > 0 ? charges / ca : null,
    seuil, depasseSeuil: seuil === null ? null : ca > seuil,
    abattement,
    baseImposable: abattement === null ? null : ca * (1 - abattement),
    reelPlusFavorable: abattement === null ? null : charges > ca * abattement,
    cotisations: tauxCotis === null ? null : ca * tauxCotis,
    versementLiberatoire: tauxVL === null ? null : ca * tauxVL,
    seuilTva, depasseTva: seuilTva === null ? null : ca > seuilTva
  };
}

/* ------------------------------------------- Cotisations sociales --- */
/* Moteur générique : un barème est une liste de lignes décrites comme des
   données (voir le commentaire de pass_annuel dans params.js). Les fonctions
   de calcul reçoivent le barème et le PASS en argument : elles sont testables
   avec un barème fictif, et ne lisent jamais un chiffre en dur. */

/** Taux interpolé linéairement entre des points { pass, taux }. */
export function tauxProgressif(points, xPass) {
  if (xPass <= points[0].pass) return points[0].taux;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (xPass <= b.pass) return a.taux + (b.taux - a.taux) * (xPass - a.pass) / (b.pass - a.pass);
  }
  return points[points.length - 1].taux;
}

/** Montant d'une ligne sur une assiette donnée. */
export function montantLigne(l, assiette, pass) {
  const a = Math.max(assiette, (l.plancherPass ?? 0) * pass, l.plancher ?? 0);
  return Math.max(montantBrut(l, a, pass), l.minimum ?? 0);
}
function montantBrut(l, a, pass) {
  if (l.mode === "progressif") {                     // taux interpolé, sur l'assiette limitée au plafond éventuel
    const b = Math.min(a, (l.plafondPass ?? Infinity) * pass);
    return b * tauxProgressif(l.points, b / pass);
  }
  if (l.mode === "seuil") {                          // taux sur toute l'assiette, dès qu'elle dépasse le seuil
    if (a <= l.seuilPass * pass) return 0;
    return Math.min(a, (l.plafondPass ?? Infinity) * pass) * l.taux;
  }
  let total = 0, bas = 0;
  for (const t of l.tranches) {
    const haut = t.jusquaPass == null ? Infinity : t.jusquaPass * pass;
    if (a > bas) total += (Math.min(a, haut) - bas) * t.taux;
    bas = haut;
  }
  return total;
}

/** Assiette nommée, à partir de son montant de référence. */
export function assiette(def, reference, pass) {
  const f = def.facteur ?? 1;
  let a = def.facteurJusquaPass == null
    ? reference * f
    : Math.min(reference, def.facteurJusquaPass * pass) * f + Math.max(0, reference - def.facteurJusquaPass * pass);
  if (def.abattement) {
    let ab = reference * def.abattement;
    if (def.abattementMinPass != null) ab = Math.max(ab, def.abattementMinPass * pass);
    if (def.abattementMaxPass != null) ab = Math.min(ab, def.abattementMaxPass * pass);
    a = Math.max(0, a - ab);
  }
  return Math.max(0, a);
}

/**
 * Cotisations d'un travailleur indépendant au réel.
 * @param {number} benefice  bénéfice avant cotisations sociales
 * @returns lignes détaillées, total, part déductible, résultat fiscal
 */
export function cotisationsIndependant(benefice, bareme, pass) {
  const B = Math.max(0, benefice);
  let deductibles = 0, lignes = [];
  for (let i = 0; i < 200; i++) {            // point fixe : l'assiette « apres » dépend des cotisations
    const ref = { avant: B, apres: Math.max(0, B - deductibles) };
    lignes = bareme.lignes.map(l => {
      const def = bareme.assiettes[l.assiette];
      const a = assiette(def, ref[def.base], pass);
      return { libelle: l.libelle, assiette: a, montant: montantLigne(l, a, pass), deductible: l.deductibleIR };
    });
    const d = lignes.filter(l => l.deductible).reduce((x, l) => x + l.montant, 0);
    if (Math.abs(d - deductibles) < 0.005) { deductibles = d; break; }
    deductibles = d;
  }
  const total = lignes.reduce((x, l) => x + l.montant, 0);
  return { benefice: B, lignes, total, deductibles, resultatFiscal: B - deductibles, disponible: B - total };
}

/** Cotisations d'un assimilé salarié pour un salaire brut donné. */
export function cotisationsSalaire(brut, bareme, pass) {
  const lignes = bareme.lignes.map(l => {
    const a = assiette(bareme.assiettes[l.assiette], brut, pass);
    return { libelle: l.libelle, payeur: l.payeur, assiette: a, montant: montantLigne(l, a, pass), deductible: l.deductibleIR };
  });
  const somme = f => lignes.filter(f).reduce((x, l) => x + l.montant, 0);
  const employeur = somme(l => l.payeur === "employeur");
  const salarie = somme(l => l.payeur === "salarie");
  const salarieNonDeductible = somme(l => l.payeur === "salarie" && !l.deductible);
  return {
    brut, lignes, employeur, salarie, cout: brut + employeur, net: brut - salarie,
    netImposableAvantFrais: brut - salarie + salarieNonDeductible
  };
}

/** Salaire brut dont le coût total (brut + cotisations patronales) égale le budget. */
export function salairePourBudget(budget, bareme, pass) {
  let bas = 0, haut = Math.max(0, budget);
  for (let i = 0; i < 100; i++) {
    const m = (bas + haut) / 2;
    if (cotisationsSalaire(m, bareme, pass).cout > budget) haut = m; else bas = m;
  }
  return cotisationsSalaire(bas, bareme, pass);
}

/* -------------------------------------------- Impôt du foyer --- */

/** Supplément d'impôt sur le revenu que provoque un revenu ajouté au foyer. */
export function irSupplementaire(revenu, foyer) {
  const { autres = 0, couple = false, enfants = 0 } = foyer;
  return impotRevenu(autres + Math.max(0, revenu), couple, enfants).net - impotRevenu(autres, couple, enfants).net;
}

/** Déduction forfaitaire pour frais professionnels sur un salaire, si vérifiée. */
export function deductionFraisPro(netImposable) {
  if (!estUtilisable("ir_abattement_frais_pro")) return null;
  const d = exiger("ir_abattement_frais_pro");
  return Math.min(Math.max(netImposable * d.taux, d.minimum), d.plafond, netImposable);
}

/* -------------------------------- Comparaison du net en poche --- */

const nonChiffre = (cle, nom, raison) => ({ cle, nom, net: null, raison });
/* L'ACRE est présentée comme une économie de cotisations, sans recalcul de
   l'impôt ni du salaire qu'elle permettrait : c'est un ordre de grandeur. */
const ACRE = "Cotisations économisées la première année avec l'ACRE (avant impôt)";
const bareme = cle => estUtilisable(cle) && estUtilisable("pass_annuel")
  ? { b: exiger(cle), pass: exiger("pass_annuel") } : null;
const somme = (arr, f) => arr.reduce((x, y) => x + f(y), 0);

/* ACRE ------------------------------------------------------------- */

/** Part exonérée selon le revenu : `partMax` jusqu'au premier seuil (en PASS),
    dégressive ensuite, nulle au second seuil. */
export function facteurAcre(revenu, nonMicro, pass) {
  const max = nonMicro.partMax ?? 1;
  const a = nonMicro.exonerationTotaleJusquaPass * pass, b = nonMicro.exonerationNulleAPass * pass;
  if (revenu <= a) return max;
  if (revenu >= b) return 0;
  return max * (b - revenu) / (b - a);
}
/** Montant exonéré sur les lignes désignées par leur libellé. */
export function exonerationAcre(lignes, libelles, facteur) {
  return facteur * somme(lignes.filter(l => libelles.includes(l.libelle)), l => l.montant);
}

/**
 * ACRE hors micro, selon l'art. D. 131-6-1 CSS : jusqu'au premier seuil, part
 * maximale des cotisations dues ; entre les deux seuils, part maximale des
 * cotisations calculées AU PREMIER SEUIL (E), réduite linéairement jusqu'au
 * second : 0,25 E / 0,25 PSS × (PSS − R) dans le texte.
 * @param lignesR  lignes calculées pour le revenu R
 * @param lignesA  lignes calculées pour un revenu égal au premier seuil
 */
export function acreNonMicro(R, lignesR, lignesA, libelles, nm, pass) {
  const a = nm.exonerationTotaleJusquaPass * pass, b = nm.exonerationNulleAPass * pass;
  if (R <= a) return exonerationAcre(lignesR, libelles, nm.partMax);
  if (R >= b) return 0;
  return exonerationAcre(lignesA, libelles, nm.partMax) * (b - R) / (b - a);
}

/**
 * ACRE en micro, selon l'art. D. 131-6-3 CSS : taux réduit = taux normal × facteur,
 * arrondi au pas supérieur ; l'économie ne porte que sur le chiffre d'affaires
 * correspondant, après abattement, à un revenu de `plafondRevenuPass` PASS.
 */
export function acreMicro(ca, taux, abattement, micro, pass) {
  const pas = micro.arrondiSuperieur ?? 0;
  const brut = taux * micro.facteurTaux;
  const reduit = pas ? Math.ceil(brut / pas - 1e-9) * pas : brut;
  const plafond = micro.plafondRevenuPass != null ? micro.plafondRevenuPass * pass / (1 - abattement) : Infinity;
  return { tauxReduit: reduit, economie: (taux - reduit) * Math.min(Math.max(0, ca), plafond) };
}
const acreParams = () => estUtilisable("acre") ? exiger("acre") : null;

/* Répartition rémunération / dividendes ------------------------------ */

/**
 * SASU : une part `r` (0 à 1) du bénéfice finance le coût total du salaire ;
 * le reste, après IS, est distribué en dividendes au PFU.
 */
export function sasuMixte(B, r, foyer, sal) {
  const c = salairePourBudget(r * B, sal.b, sal.pass);
  const frais = c.brut > 0 ? deductionFraisPro(c.netImposableAvantFrais) : 0;
  const irSal = c.brut > 0 ? irSupplementaire(c.netImposableAvantFrais - frais, foyer) : 0;
  const restant = Math.max(0, B - c.cout);
  const is = impotSocietes(restant).impot;
  const D = restant - is;
  const pfu = exiger("pfu_global").standard;
  return {
    r, brut: c.brut, cotisations: c.employeur + c.salarie, is, dividendes: D, prelevementDiv: D * pfu,
    ir: irSal, net: c.net - irSal + D * (1 - pfu), lignesSalaire: c.lignes, revenuSalaire: c.brut, netSalaire: c.net
  };
}

/**
 * EURL (ou SARL) à l'IS, gérant majoritaire : une part `r` du bénéfice finance
 * sa rémunération et ses cotisations ; le reste, après IS, est distribué. La
 * fraction des dividendes qui dépasse le seuil (part du capital, des primes et
 * des comptes courants) supporte les cotisations des indépendants.
 */
export function eurlIS(B, r, foyer, capitalBase, tns, g) {
  const ci = cotisationsIndependant(r * B, tns.b, tns.pass);
  const charge = Math.max(r * B, ci.total);              // cotisations minimales dues même sans rémunération
  const R = Math.max(0, r * B - ci.total);
  const imposableRem = Math.max(0, charge - ci.deductibles);
  const frais = g.deductionFraisProRemuneration && imposableRem > 0 ? deductionFraisPro(imposableRem) : 0;
  const irRem = irSupplementaire(imposableRem - frais, foyer);
  const restant = Math.max(0, B - charge);
  const is = impotSocietes(restant).impot;
  const D = restant - is;
  const P = Math.max(0, D - g.seuilDividendesFraction * Math.max(0, capitalBase));
  const cotDiv = P > 0 ? cotisationsIndependant(charge + P, tns.b, tns.pass).total - ci.total : 0;
  const prelevementDiv = D * exiger("pfu_part_ir") + (g.psSurPartSoumise ? D : D - P) * exiger("ps_taux_standard");
  return {
    r, remuneration: R, cotisations: ci.total + cotDiv, cotisationsDividendes: cotDiv, is, dividendes: D,
    partSoumise: P, prelevementDiv, ir: irRem, net: R - irRem + D - prelevementDiv - cotDiv,
    lignesTns: ci.lignes, revenuGerant: R, chargeRemuneration: charge
  };
}

/** Parcourt les répartitions de 0 à 100 % et garde la plus favorable au net. */
export function meilleureRepartition(fn) {
  let best = null;
  const points = [];
  for (let k = 0; k <= 100; k++) {
    const x = fn(k / 100);
    if (k % 25 === 0) points.push(x);
    if (!best || x.net > best.net + 0.005) best = x;
  }
  return { meilleure: best, points };
}

/* Allocation chômage -------------------------------------------------- */

/**
 * ARE maintenue la première année et ARCE, pour un revenu d'activité annuel retenu.
 * @param {object} c  { areMensuelle, moisRestants, salaireAnterieur (brut mensuel, ou 0 si inconnu) }
 * Plafonds appliqués s'ils figurent au registre : total versé en cumul limité à une
 * part des droits restants ; ARE + revenu du mois limités au salaire antérieur.
 */
export function chomage(c, revenuAnnuel, areP, arceP) {
  const are = Math.max(0, c.areMensuelle), mois = Math.max(0, c.moisRestants);
  const revenuMois = Math.max(0, revenuAnnuel) / 12;
  let parMois = Math.max(0, are - areP.tauxDeduction * revenuMois);
  const plafondSalaire = areP.plafondSalaireAnterieur && c.salaireAnterieur > 0;
  if (plafondSalaire) parMois = Math.min(parMois, Math.max(0, c.salaireAnterieur - revenuMois));
  const reliquat = are * mois;
  let premiere = parMois * Math.min(12, mois);
  const plafondDroits = areP.plafondPartDroits != null ? areP.plafondPartDroits * reliquat : null;
  if (plafondDroits !== null) premiere = Math.min(premiere, plafondDroits);
  return {
    areMois: parMois, arePremiereAnnee: premiere, reliquat, plafondDroits,
    plafondSalaireApplique: plafondSalaire,
    /* Revenu mensuel retenu à partir duquel la réduction absorbe toute l'ARE. */
    revenuAnnulant: areP.tauxDeduction > 0 ? are / areP.tauxDeduction : null,
    /* Ce que l'ARE maintenue peut verser au plus, toutes années confondues :
       le plafond de part des droits s'il s'applique, sinon les droits restants. */
    areMaximum: plafondDroits ?? reliquat,
    /* Mois de cumul au rythme actuel avant d'atteindre ce maximum. */
    moisAvantMaximum: parMois > 0 ? (plafondDroits ?? reliquat) / parMois : null,
    arce: arceP ? arceP.part * reliquat * (1 - (arceP.retenue ?? 0)) : null
  };
}

/**
 * Net en poche estimé, forme par forme, pour un bénéfice avant rémunération.
 * @param {object} o  categorie ("vente"|"services"|"bnc"), reglementee (bool),
 *   ca, charges, foyer { autres, couple, enfants }, capitalBase (capital, primes
 *   et comptes courants), acre (bool), associes (bool),
 *   chomage { areMensuelle, moisRestants } | null
 */
export function comparerNets(o) {
  const B = Math.max(0, o.ca - o.charges);
  const res = [];
  const acre = o.acre ? acreParams() : null;
  const tns = bareme("tns_cotisations");
  const sal = bareme("assimile_salarie_cotisations");
  const g = estUtilisable("eurl_is_gerant") ? exiger("eurl_is_gerant") : null;

  /* À plusieurs, les formes individuelles sont exclues et les sociétés
     prennent leur nom pluripersonnel. */
  const nomSA = o.associes ? "SAS" : "SASU";

  /* 1. Micro-entreprise : cotisations sur le CA, impôt sur le bénéfice forfaitaire. */
  const m = microEntreprise(o.categorie, o.ca, o.charges);
  if (o.associes) { /* forme individuelle : sans objet */ }
  else if (o.reglementee) res.push(nonChiffre("micro", "Micro-entreprise", "selon votre caisse"));
  else if (m.cotisations === null || m.baseImposable === null) res.push(nonChiffre("micro", "Micro-entreprise", "à vérifier"));
  else if (m.depasseSeuil) res.push(nonChiffre("micro", "Micro-entreprise", "plafond dépassé"));
  else {
    const ir = irSupplementaire(m.baseImposable, o.foyer);
    const x = {
      cle: "micro", nom: "Micro-entreprise", cotisations: m.cotisations, impots: ir,
      net: B - m.cotisations - ir,
      detail: [["Cotisations sur le chiffre d'affaires", m.cotisations],
               ["Impôt sur le revenu supplémentaire du foyer (barème)", ir]],
      variantes: [],
      revenuChomage: { ca: o.ca, caAbattu: m.baseImposable }
    };
    if (m.versementLiberatoire !== null) x.variantes.push(["Net avec le versement libératoire, si vous y avez droit", B - m.cotisations - m.versementLiberatoire]);
    if (o.acre) x.variantes.push([ACRE, acre?.micro
      ? acreMicro(o.ca, exiger("micro_taux_cotisations")[o.categorie], m.abattement, acre.micro, exiger("pass_annuel")).economie
      : null]);
    res.push(x);
  }

  /* 2. Indépendant au réel : EI ou EURL à l'IR, tout le bénéfice prélevé. */
  const NOM_IND = "Indépendant au réel (EI, EURL à l'IR)";
  if (o.associes) { /* forme individuelle : sans objet */ }
  else if (o.reglementee) res.push(nonChiffre("independant", NOM_IND, "selon votre caisse"));
  else if (!tns) res.push(nonChiffre("independant", NOM_IND, "à vérifier"));
  else {
    const c = cotisationsIndependant(B, tns.b, tns.pass);
    const ir = irSupplementaire(c.resultatFiscal, o.foyer);
    const x = {
      cle: "independant", nom: NOM_IND, cotisations: c.total, impots: ir, net: c.disponible - ir,
      detail: [["Cotisations et contributions sociales", c.total], ["Impôt sur le revenu supplémentaire du foyer", ir]],
      variantes: [], revenuChomage: { resultat: c.resultatFiscal }
    };
    /* Indépendant : le revenu R comparé au PASS reste à préciser (avant ou après
       l'abattement d'assiette) ; tant que lignesTns n'est pas renseigné, rien n'est chiffré. */
    if (o.acre) x.variantes.push([ACRE, acre?.nonMicro?.lignesTns
      ? acreNonMicro(c.resultatFiscal, c.lignes,
          cotisationsIndependant(acre.nonMicro.exonerationTotaleJusquaPass * tns.pass, tns.b, tns.pass).lignes,
          acre.nonMicro.lignesTns, acre.nonMicro, tns.pass)
      : null]);
    res.push(x);
  }

  /* 3. EURL à l'IS : répartition entre rémunération et dividendes. */
  const NOM_EURL = o.associes ? "SARL à l'IS, gérant majoritaire" : "EURL à l'IS, gérant majoritaire";
  if (o.reglementee) res.push(nonChiffre("eurl_is", NOM_EURL, "selon votre caisse"));
  else if (!tns || !g) res.push(nonChiffre("eurl_is", NOM_EURL, "à vérifier"));
  else {
    const rep = meilleureRepartition(r => eurlIS(B, r, o.foyer, o.capitalBase, tns, g));
    const b = rep.meilleure;
    res.push({
      cle: "eurl_is", nom: NOM_EURL, cotisations: b.cotisations, impots: b.ir + b.is + b.prelevementDiv, net: b.net,
      repartition: rep, sousTitre: `${Math.round(b.r * 100)} % du bénéfice en rémunération`,
      detail: [["Cotisations (rémunération et dividendes soumis)", b.cotisations], ["Impôt sur les sociétés", b.is],
               ["Impôt et prélèvements sur les dividendes", b.prelevementDiv], ["Impôt sur le revenu sur la rémunération", b.ir]],
      variantes: [], revenuChomage: { gerant: { nette: b.revenuGerant, avantCotisations: b.chargeRemuneration }, dividendes: b.dividendes,
        dividendesSoumis: b.partSoumise }
    });
  }

  /* 4. SASU : tout en salaire, tout en dividendes, et la meilleure répartition. */
  if (!sal) res.push(nonChiffre("salaire", `${nomSA}, tout en salaire`, "à vérifier"));
  else {
    const x1 = sasuMixte(B, 1, o.foyer, sal);
    const x = {
      cle: "salaire", nom: `${nomSA}, tout en salaire`, cotisations: x1.cotisations, impots: x1.ir + x1.is + x1.prelevementDiv,
      net: x1.net,
      detail: [["Cotisations patronales et salariales", x1.cotisations],
               ["Impôt sur le revenu supplémentaire du foyer", x1.ir]],
      variantes: [], revenuChomage: { salaire: { brut: x1.revenuSalaire, net: x1.netSalaire } }
    };
    if (o.acre) x.variantes.push([ACRE, acre?.nonMicro?.lignesSalarie
      ? acreNonMicro(x1.brut, x1.lignesSalaire,
          cotisationsSalaire(acre.nonMicro.exonerationTotaleJusquaPass * sal.pass, sal.b, sal.pass).lignes,
          acre.nonMicro.lignesSalarie, acre.nonMicro, sal.pass)
      : null]);
    res.push(x);
  }
  const is = impotSocietes(B);
  const pfu = exiger("pfu_global").standard;
  const dist = B - is.impot;
  res.push({
    cle: "dividendes", nom: `${nomSA}, tout en dividendes`, cotisations: 0, impots: is.impot + dist * pfu,
    net: dist * (1 - pfu),
    detail: [["Impôt sur les sociétés", is.impot], ["Prélèvement forfaitaire unique", dist * pfu]],
    variantes: [], revenuChomage: { dividendes: dist, dividendesSoumis: 0 }
  });
  if (sal) {
    const rep = meilleureRepartition(r => sasuMixte(B, r, o.foyer, sal));
    const b = rep.meilleure;
    res.push({
      cle: "sasu_mixte", nom: `${nomSA}, meilleure répartition`, cotisations: b.cotisations,
      impots: b.ir + b.is + b.prelevementDiv, net: b.net, repartition: rep,
      sousTitre: `${Math.round(b.r * 100)} % du bénéfice en salaire`,
      detail: [["Cotisations sur le salaire", b.cotisations], ["Impôt sur les sociétés", b.is],
               ["Prélèvement forfaitaire sur les dividendes", b.prelevementDiv], ["Impôt sur le revenu sur le salaire", b.ir]],
      variantes: [], revenuChomage: { salaire: { brut: b.revenuSalaire, net: b.netSalaire }, dividendes: b.dividendes,
        dividendesSoumis: 0 }
    });
  }

  /* 5. Allocation chômage : ARE maintenue la première année, ou ARCE. */
  if (o.chomage) {
    const areP = estUtilisable("are_cumul") ? exiger("are_cumul") : null;
    const arceP = estUtilisable("arce") ? exiger("arce") : null;
    for (const x of res) {
      if (x.net === null) continue;
      if (!areP) { x.chomage = arceP ? { manque: true, arce: chomage(o.chomage, 0, { tauxDeduction: 0 }, arceP).arce } : null; continue; }
      const rr = areP.revenuRetenu, rc = x.revenuChomage;
      /* Une forme dont la règle de revenu retenu n'est pas au registre n'est pas chiffrée. */
      const manque = (rc.ca !== undefined && rr.micro == null) || (rc.resultat !== undefined && rr.independant == null)
        || (rc.salaire && rr.salaire == null) || (rc.gerant && rr.gerant == null)
        || (rc.dividendes !== undefined && rr.dividendes == null);
      if (manque) { x.chomage = { manque: true, arce: arceP ? chomage(o.chomage, 0, areP, arceP).arce : null }; continue; }
      let revenu = 0;
      if (rc.ca !== undefined) revenu = rr.micro === "ca" ? rc.ca : rc.caAbattu;
      if (rc.resultat !== undefined) revenu += rc.resultat;
      if (rc.salaire) revenu += rc.salaire[rr.salaire];
      if (rc.gerant) revenu += rc.gerant[rr.gerant];
      /* "partSoumise" : seule la fraction soumise aux cotisations des indépendants
         (nulle pour les dividendes du président de SAS). */
      if (rc.dividendes !== undefined && rr.dividendes)
        revenu += rr.dividendes === "partSoumise" ? rc.dividendesSoumis : rc.dividendes;
      x.chomage = { revenuRetenu: revenu, ...chomage(o.chomage, revenu, areP, arceP) };
    }
  }
  return res;
}

/* Exposé pour la page Paramètres */
export { P };
