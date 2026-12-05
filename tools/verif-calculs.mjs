/* Vérification des calculs contre des cas de référence issus de sources publiées.
   À exécuter à chaque modification de params.js ou calculs.js :  node tools/verif-calculs.mjs */
import { impotRevenu, baremeIR, parts, dividendes, plusValueImmo, abattementIR, abattementPS,
  impotSocietes, societeDividendes, microEntreprise, cotisationsIndependant, cotisationsSalaire,
  salairePourBudget, irSupplementaire, sasuMixte, eurlIS, chomage, facteurAcre, montantLigne,
  acreNonMicro, acreMicro, comparerNets } from "../assets/js/calculs.js";
import { orienter } from "../assets/js/statuts.js";
import { exiger } from "../assets/js/params.js";

let ko = 0;
const r2 = n => Math.round(n * 100) / 100;
function att(nom, obtenu, attendu, tol = 0.5) {
  const ok = Math.abs(obtenu - attendu) <= tol;
  if (!ok) ko++;
  console.log(`${ok ? "  OK " : "  KO "} ${nom} : obtenu ${r2(obtenu)} / attendu ${attendu}`);
}

console.log("\n--- IR : barème 2026 (revenus 2025) ---");
// Source : service-public.gouv.fr A18045, exemple officiel
att("Célibataire 30 000 €, 1 part", impotRevenu(30000, false, 0).impotBrut, 2103.99, 0.01);
// Source : Hagnéré Patrimoine, barème IR 2026
att("Célibataire 20 000 € — impôt brut", impotRevenu(20000, false, 0).impotBrut, 924, 0.01);
att("Célibataire 20 000 € — décote", impotRevenu(20000, false, 0).decote, 479, 1);
att("Célibataire 20 000 € — net", impotRevenu(20000, false, 0).net, 445, 1);
// Couple 60 000 €, 2 parts : quotient identique au cas officiel, x2, pas de décote
att("Couple 60 000 €, 2 parts", impotRevenu(60000, true, 0).net, 4207.98, 0.02);

console.log("\n--- Parts (CGI art. 194) ---");
att("Couple + 3 enfants", parts({ couple: true, enfants: 3 }).total, 4);
att("Couple + 2 enfants", parts({ couple: true, enfants: 2 }).total, 3);
att("Célibataire + 1 enfant", parts({ couple: false, enfants: 1 }).total, 1.5);

console.log("\n--- Plafonnement du quotient familial ---");
const hautRevenu = impotRevenu(150000, true, 2);
att("Avantage plafonné à 2 x 1 807 €", hautRevenu.plafond, 3614);
console.log(`   (plafonnement déclenché : ${hautRevenu.plafonne}, avantage brut ${r2(hautRevenu.avantage)} €)`);

console.log("\n--- Décote : cohérence du point de sortie ---");
// À l'impôt brut = seuil, la décote calculée doit être ~nulle.
att("Décote au seuil célibataire (1 982 €)", Math.max(0, 897 - 0.4525 * 1982), 0.14, 0.15);

console.log("\n--- Dividendes : PFU 31,4 % ---");
const d = dividendes(10000, 0.30);
att("PFU total sur 10 000 €", d.pfu.total, 3140, 0.01);
att("PS sur 10 000 €", d.ps, 1860, 0.01);
att("Base barème (abattement 40 %)", d.bareme.base, 6000, 0.01);

console.log("\n--- Abattements plus-value immobilière (CGI art. 150 VC) ---");
att("IR à 21 ans", abattementIR(21), 0.96, 0.0001);
att("IR à 22 ans", abattementIR(22), 1, 0.0001);
att("IR à 14 ans", abattementIR(14), 0.54, 0.0001);
att("PS à 14 ans", abattementPS(14), 0.1485, 0.0001);
att("PS à 22 ans", abattementPS(22), 0.28, 0.0001);
att("PS à 30 ans", abattementPS(30), 1, 0.0001);
att("IR à 5 ans (aucun abattement)", abattementIR(5), 0);

console.log("\n--- Plus-value immobilière : cas complet ---");
// Source : exemple publié (ad-immo.fr) — 290 000 / 180 000 + forfait 7,5 % + 25 000 de travaux, 14 ans
const pv = plusValueImmo({ prixCession: 290000, fraisVente: 0, prixAcquisition: 180000,
  fraisAcquisition: null, travaux: 25000, annees: 14, bati: true });
att("Prix d'acquisition corrigé", pv.acquisition, 218500, 0.01);
att("Plus-value brute", pv.brute, 71500, 0.01);
att("Plus-value nette IR", pv.netteIR, 32890, 0.01);
att("Plus-value nette PS", pv.nettePS, 60882.25, 0.5);
att("Impôt total", pv.total, 16721, 1);

console.log("\n--- Choix du statut : cohérence arithmétique et logique ---");
// Ce ne sont PAS des cas publiés : des contrôles de cohérence recalculés à la main
// à partir des paramètres du registre (IS 15 % jusqu'à 42 500 €, 25 % au-delà ;
// PFU 31,4 %). Ils détectent une régression du code, pas une erreur de paramètre.
// 42 500 × 15 % = 6 375 ; 57 500 × 25 % = 14 375 ; total 20 750.
att("IS sur 100 000 € de bénéfice", impotSocietes(100000).impot, 20750, 0.01);
att("IS sur 30 000 € (tout au taux réduit)", impotSocietes(30000).impot, 4500, 0.01);
// 100 000 − 20 750 = 79 250 distribuables ; 30 000 / 0,686 = 43 731,78 bruts ; reste 35 518,22.
const sd = societeDividendes(100000, 30000);
att("Dividende brut pour 30 000 € nets", sd.brutNecessaire, 43731.78, 0.01);
att("Net perçu", sd.net, 30000, 0.01);
att("Bénéfice restant en société", sd.reserve, 35518.22, 0.01);
att("Revenu hors d'atteinte détecté", societeDividendes(20000, 30000).suffisant ? 1 : 0, 0);
// Régime micro — exemples publiés par service-public (vérifiés le 2026-12-05).
// F23267 « Régime fiscal de la micro-entreprise » : vente, CA 175 000 € → bénéfice 50 750 € ;
// prestation de services BIC, CA 65 000 € → 32 500 € ; activité libérale BNC, CA 65 000 € → 42 900 €.
// https://entreprendre.service-public.gouv.fr/vosdroits/F23267
att("Micro vente : base imposable (F23267)", microEntreprise("vente", 175000, 0).baseImposable, 50750, 0.01);
att("Micro services BIC : base imposable (F23267)", microEntreprise("services", 65000, 0).baseImposable, 32500, 0.01);
att("Micro BNC : base imposable (F23267)", microEntreprise("bnc", 65000, 0).baseImposable, 42900, 0.01);
// F37353 « Régime micro-social » : CA mensuel de 3 500 € en vente → 3 500 × 12,3 % = 430,5 €.
// https://entreprendre.service-public.gouv.fr/vosdroits/F37353
att("Micro vente : cotisations sur 3 500 € (F37353)", microEntreprise("vente", 3500, 0).cotisations, 430.5, 0.01);
const exclues = s => orienter(s).filter(f => f.verdict === "exclue").map(f => f.cle).sort().join(",");
att("Seul : SARL et SAS exclues", exclues({ associes: false }) === "sarl,sas" ? 1 : 0, 1);
att("À plusieurs : formes individuelles et unipersonnelles exclues",
  exclues({ associes: true }) === "ei_reel,eurl,micro,sasu" ? 1 : 0, 1);

const premiere = s => orienter(s)[0].cle;
att("Réglementée, réserve et investisseurs : SEL devant la SASU", premiere({ activite: "reglementee", reserve: true, investisseurs: true }) === "sel" ? 1 : 0, 1);
att("Rester salarié, vente : CAE en tête", premiere({ activite: "vente", salarie: true }) === "cae" ? 1 : 0, 1);
att("Rester salarié à plusieurs : CAE écartée", orienter({ activite: "services", salarie: true, associes: true }).find(f => f.cle === "cae").verdict === "exclue" ? 1 : 0, 1);
att("Projet coopératif à plusieurs : SCOP en tête", premiere({ associes: true, coop: true, activite: "services" }) === "scop" ? 1 : 0, 1);
att("Location nue à plusieurs : SCI en tête", premiere({ associes: true, activite: "immobilier" }) === "sci" ? 1 : 0, 1);
att("Profession réglementée : SEL en tête", premiere({ activite: "reglementee" }) === "sel" ? 1 : 0, 1);
att("Rester salarié, services : portage en tête", premiere({ activite: "bnc", salarie: true }) === "portage" ? 1 : 0, 1);
att("Portage écarté pour la vente", orienter({ activite: "vente", salarie: true }).find(f => f.cle === "portage").verdict === "exclue" ? 1 : 0, 1);

console.log("\n--- Moteur de cotisations : barèmes FICTIFS, résultats recalculés à la main ---");
// Ces barèmes n'ont rien de réel : ils testent la mécanique (tranches, taux progressif,
// plancher, abattement borné, assiette circulaire, salaire pour un budget).
const PASSF = 40000;
const ligne = (o) => ({ libelle: "l", payeur: "independant", assiette: "a", mode: "tranches", deductibleIR: true, ...o });
const bar = (def, ...lignes) => ({ assiettes: { a: def }, lignes });
// 40 000 × 10 % + 20 000 × 5 % = 5 000
att("Tranches en PASS", cotisationsIndependant(60000, bar({ base: "avant" },
  ligne({ tranches: [{ jusquaPass: 1, taux: 0.10 }, { jusquaPass: null, taux: 0.05 }] })), PASSF).total, 5000, 0.01);
// 20 000 = 0,5 PASS → taux interpolé 5 % → 1 000
att("Taux progressif", cotisationsIndependant(20000, bar({ base: "avant" },
  ligne({ mode: "progressif", points: [{ pass: 0, taux: 0 }, { pass: 1, taux: 0.10 }] })), PASSF).total, 1000, 0.01);
// bénéfice nul, plancher 0,5 PASS = 20 000 × 10 % = 2 000 dus, disponible −2 000
const pl = cotisationsIndependant(0, bar({ base: "avant" }, ligne({ tranches: [{ jusquaPass: null, taux: 0.10 }], plancherPass: 0.5 })), PASSF);
att("Plancher (cotisation minimale)", pl.total, 2000, 0.01);
att("Disponible négatif sans bénéfice", pl.disponible, -2000, 0.01);
// abattement 26 % borné à [0,0176 ; 1,3] PASS : 100 000 → 74 000 ; 1 000 → 1 000 − 704 = 296
const ab = { base: "avant", abattement: 0.26, abattementMinPass: 0.0176, abattementMaxPass: 1.3 };
const l10 = ligne({ tranches: [{ jusquaPass: null, taux: 0.10 }] });
att("Abattement proportionnel", cotisationsIndependant(100000, bar(ab, l10), PASSF).total, 7400, 0.01);
att("Abattement porté au minimum", cotisationsIndependant(1000, bar(ab, l10), PASSF).total, 29.6, 0.01);
// assiette « apres » : R = 60 000 − 20 % R → R = 50 000, cotisations 10 000
const circ = cotisationsIndependant(60000, bar({ base: "apres" }, ligne({ tranches: [{ jusquaPass: null, taux: 0.20 }] })), PASSF);
att("Assiette circulaire : cotisations", circ.total, 10000, 0.01);
att("Assiette circulaire : résultat fiscal", circ.resultatFiscal, 50000, 0.01);
// salaire : patronal 40 %, salarial 20 % déductible, CSG fictive 2,9 % non déductible sur 98,25 % du brut
const barS = { assiettes: { brut: { base: "brut" }, csg: { base: "brut", facteur: 0.9825, facteurJusquaPass: 4 } }, lignes: [
  { libelle: "p", payeur: "employeur", assiette: "brut", mode: "tranches", tranches: [{ jusquaPass: null, taux: 0.40 }], deductibleIR: true },
  { libelle: "s", payeur: "salarie", assiette: "brut", mode: "tranches", tranches: [{ jusquaPass: null, taux: 0.20 }], deductibleIR: true },
  { libelle: "c", payeur: "salarie", assiette: "csg", mode: "tranches", tranches: [{ jusquaPass: null, taux: 0.029 }], deductibleIR: false }] };
// budget 70 000 = brut × 1,40 → brut 50 000 ; salarial 10 000 + 49 125 × 2,9 % = 1 424,63
const sb = salairePourBudget(70000, barS, PASSF);
att("Salaire pour un budget : brut", sb.brut, 50000, 0.01);
att("Salaire : net", sb.net, 50000 - 10000 - 1424.625, 0.01);
att("Salaire : net imposable (CSG non déductible réintégrée)", sb.netImposableAvantFrais, 40000, 0.01);
// IR supplémentaire : célibataire sans autre revenu, 30 000 € → impôt du cas officiel (A18045)
att("IR supplémentaire, cas officiel 30 000 €", irSupplementaire(30000, { autres: 0 }), 2103.99, 0.01);

console.log("\n--- Répartitions, ACRE, chômage : paramètres FICTIFS, recalculés à la main ---");
const fSeul = { autres: 0, couple: false, enfants: 0 };
const salF = { b: { assiettes: { b: { base: "brut" } }, lignes: [
  { libelle: "p", payeur: "employeur", assiette: "b", mode: "tranches", tranches: [{ jusquaPass: null, taux: 0.40 }], deductibleIR: true },
  { libelle: "s", payeur: "salarie", assiette: "b", mode: "tranches", tranches: [{ jusquaPass: null, taux: 0.20 }], deductibleIR: true }] }, pass: PASSF };
// r = 0 : IS 7 750 sur 48 000, 40 250 distribués × (1 − 31,4 %) = 27 611,50
att("SASU, tout en dividendes", sasuMixte(48000, 0, fSeul, salF).net, 27611.5, 0.01);
// r = 0,5 : brut 17 142,86, net 13 714,29, imposable 12 342,86 → IR annulé par la décote ;
// 24 000 restants → IS 3 600 → 20 400 × 0,686 = 13 994,40 ; total 27 708,69
att("SASU, moitié en salaire", sasuMixte(48000, 0.5, fSeul, salF).net, 27708.69, 0.02);
const tnsF = { b: { assiettes: { a: { base: "avant", abattement: 0.26 } }, lignes: [
  { libelle: "x", payeur: "independant", assiette: "a", mode: "tranches", tranches: [{ jusquaPass: null, taux: 0.40 }], deductibleIR: true }] }, pass: PASSF };
const gF = { seuilDividendesFraction: 0.10, psSurPartSoumise: false, deductionFraisProRemuneration: true };
// r = 0 : D 40 250, part soumise 39 250 → cotisations 39 250 × 0,74 × 40 % = 11 618 ;
// prélèvements 40 250 × 12,8 % + 1 000 × 18,6 % = 5 338 ; net 23 294
att("EURL à l'IS, tout en dividendes", eurlIS(48000, 0, fSeul, 10000, tnsF, gF).net, 23294, 0.01);
// r = 1 : cotisations 14 208, rémunération 33 792, frais 10 % → 30 412,80 imposables → IR 2 227,83
att("EURL à l'IS, tout en rémunération", eurlIS(48000, 1, fSeul, 10000, tnsF, gF).net, 31564.17, 0.01);
// ARE 1 500 €/mois, 18 mois, revenu 12 000 €/an, réduction 70 % : 800 €/mois, 9 600 € la 1re année ;
// ARCE 60 % × 27 000 = 16 200
const ch = chomage({ areMensuelle: 1500, moisRestants: 18 }, 12000, { tauxDeduction: 0.70 }, { part: 0.60 });
att("ARE maintenue, première année", ch.arePremiereAnnee, 9600, 0.01);
att("ARCE", ch.arce, 16200, 0.01);
// ARE nulle dès que 70 % du revenu mensuel atteint l'ARE : 1 500 / 0,70 = 2 142,86 €/mois
att("ARE, revenu qui l'annule", ch.revenuAnnulant, 2142.857, 0.001);
// sans plafond de part : maximum = droits restants 27 000 ; 27 000 / 800 = 33,75 mois
att("ARE, maximum sans plafond", ch.areMaximum, 27000, 0.01);
att("ARE, mois avant le maximum", ch.moisAvantMaximum, 33.75, 0.001);
// plafond de 60 % : 16 200 ; 16 200 / 800 = 20,25 mois
const chP = chomage({ areMensuelle: 1500, moisRestants: 18 }, 12000, { tauxDeduction: 0.70, plafondPartDroits: 0.60 }, null);
att("ARE, maximum plafonné", chP.areMaximum, 16200, 0.01);
att("ARE, mois avant le plafond", chP.moisAvantMaximum, 20.25, 0.001);
// exonération dégressive entre 0,75 et 1 PASS : 35 000 € → (40 000 − 35 000) / 10 000 = 0,5
att("ACRE dégressive", facteurAcre(35000, { exonerationTotaleJusquaPass: 0.75, exonerationNulleAPass: 1 }, PASSF), 0.5, 0.0001);

// ACRE plafonnée à 25 % : 30 000 € (sous 0,75 PASS) → 0,25 ; 35 000 € → 0,25 × 0,5 = 0,125
const nmF = { partMax: 0.25, exonerationTotaleJusquaPass: 0.75, exonerationNulleAPass: 1 };
att("ACRE, part maximale", facteurAcre(30000, nmF, PASSF), 0.25, 0.0001);
att("ACRE, part maximale dégressive", facteurAcre(35000, nmF, PASSF), 0.125, 0.0001);
// ARE plafonnée : ancien salaire 1 500 € → ARE ≤ 1 500 − 1 000 = 500 €/mois → 6 000 € sur 12 mois
const areF = { tauxDeduction: 0.70, plafondPartDroits: 0.60, plafondSalaireAnterieur: true };
att("ARE, plafond du salaire antérieur", chomage({ areMensuelle: 1500, moisRestants: 18, salaireAnterieur: 1500 }, 12000, areF, null).arePremiereAnnee, 6000, 0.01);
// sans revenu, 6 mois restants : 9 000 € de droits, cumul plafonné à 60 % = 5 400 €
att("ARE, plafond de 60 % des droits", chomage({ areMensuelle: 1500, moisRestants: 6, salaireAnterieur: 0 }, 0, areF, null).arePremiereAnnee, 5400, 0.01);
// ARCE avec retenue de 3 % : 60 % × 27 000 × 0,97 = 15 714
att("ARCE, retenue", chomage({ areMensuelle: 1500, moisRestants: 18 }, 0, areF, { part: 0.60, retenue: 0.03 }).arce, 15714, 0.01);
// mode « seuil » : 0,14 % sur toute l'assiette au-delà de 1 PASS ; 40 000 → 0 ; 50 000 → 70
const lS = { mode: "seuil", seuilPass: 1, taux: 0.0014, plafondPass: 8 };
att("Mode seuil, sous le seuil", montantLigne(lS, 40000, PASSF), 0, 0.001);
att("Mode seuil, au-delà", montantLigne(lS, 50000, PASSF), 70, 0.001);
// ACRE hors micro, art. D. 131-6-1 : lignes fictives « m » de 1 000 € au revenu R, E = 800 € au seuil.
// R = 30 000 ≤ 0,75 × 40 000 → 25 % × 1 000 = 250 ; R = 35 000 → 25 % × 800 × (40 000 − 35 000) / 10 000 = 100
const lR = [{ libelle: "m", montant: 1000 }], lA = [{ libelle: "m", montant: 800 }];
const nmD = { partMax: 0.25, exonerationTotaleJusquaPass: 0.75, exonerationNulleAPass: 1 };
att("ACRE D. 131-6-1, sous le seuil", acreNonMicro(30000, lR, lA, ["m"], nmD, PASSF), 250, 0.001);
att("ACRE D. 131-6-1, dégressive sur E au seuil", acreNonMicro(35000, lR, lA, ["m"], nmD, PASSF), 100, 0.001);
// formule du texte : 0,25 E / 0,25 PSS × (PSS − R) = 0,25 × 800 / 10 000 × 5 000 = 100 (même résultat)
// ACRE micro, art. D. 131-6-3 : 12,3 % × 75 % = 9,225 % → arrondi au dixième supérieur 9,3 % ;
// CA 100 000, plafond 40 000 / (1 − 0,71) = 137 931 non atteint → économie (12,3 − 9,3) % × 100 000 = 3 000
const am = acreMicro(100000, 0.123, 0.71, { facteurTaux: 0.75, arrondiSuperieur: 0.001, plafondRevenuPass: 1 }, PASSF);
att("ACRE micro, taux arrondi", am.tauxReduit, 0.093, 0.0000001);
att("ACRE micro, économie", am.economie, 3000, 0.01);
// 21,2 % × 75 % = 15,9 % pile (pas d'arrondi parasite) ; CA 200 000 plafonné à 40 000 / 0,5 = 80 000 → 5,3 % × 80 000 = 4 240
const am2 = acreMicro(200000, 0.212, 0.5, { facteurTaux: 0.75, arrondiSuperieur: 0.001, plafondRevenuPass: 1 }, PASSF);
att("ACRE micro, taux exact", am2.tauxReduit, 0.159, 0.0000001);
att("ACRE micro, CA plafonné", am2.economie, 4240, 0.01);
// progressif plafonné à 3 PASS : assiette 200 000 → base 120 000 (3 PASS), taux au point 3 PASS = 8,5 %
const lP = { mode: "progressif", points: [{ pass: 0, taux: 0 }, { pass: 3, taux: 0.085 }], plafondPass: 3 };
att("Progressif plafonné", montantLigne(lP, 200000, PASSF), 10200, 0.01);
// minimum en € : 1 % de 10 000 = 100 < minimum 300 → 300 ; plancher d'assiette 50 000 € → 500
att("Cotisation minimale en €", montantLigne({ tranches: [{ jusquaPass: null, taux: 0.01 }], minimum: 300 }, 10000, PASSF), 300, 0.001);
att("Assiette minimale en €", montantLigne({ tranches: [{ jusquaPass: null, taux: 0.01 }], plancher: 50000 }, 10000, PASSF), 500, 0.001);

console.log("\n--- ARCE et cumul ARE : paramètres du REGISTRE, exemples publiés ---");
const areR = exiger("are_cumul"), arceR = exiger("arce");
// Source : France Travail, « ARE, ARCE, Acre : […] le guide complet 2026 » (consulté le 2026-12-05) :
// « Montant ARCE = 60 % × 18 000 € = 10 800 €, 3 % (participation retraites) = 10 476 € net. »
// https://www.francetravail.fr/actualites/a-laffiche/2026/are-arce-acre-creer-son-entrepri.html
att("ARCE, 18 000 € de droits restants (France Travail)", chomage({ areMensuelle: 1000, moisRestants: 18 }, 0, areR, arceR).arce, 10476, 0.01);
// Source : Unédic, fiche « Aide à la reprise ou à la création d'entreprise (ARCE) » (mise à jour le 5 octobre 2026) :
// « [(40 € x 518) x 0,60] = 12 432 € » ; « 12 432 € - 373 €* = 12 059 € » (373 € arrondi de 372,96 €).
// https://www.unedic.org/la-reglementation/fiches-thematiques/aide-la-reprise-ou-la-creation-dentreprise-arce
att("ARCE, 518 jours à 40 € (Unédic)", chomage({ areMensuelle: 40 * 518, moisRestants: 1 }, 0, areR, arceR).arce, 12059, 0.05);
// Source : Unédic, fiche « Cumul ARE-Rémunération » (mise à jour le 5 octobre 2026), activité non salariée :
// ARE de 960 €/mois, rémunération de 600 €/mois : « J = [960 - (600 x 0,70)] ÷ 32 » → 540 € avant conversion
// en jours (le moteur n'arrondit pas à 17 jours, soit 544 €).
// https://www.unedic.org/la-reglementation/fiches-thematiques/cumul-allocation-salaire
att("ARE maintenue, 960 € et 600 € de revenus (Unédic)", chomage({ areMensuelle: 960, moisRestants: 24, salaireAnterieur: 0 }, 7200, areR, null).areMois, 540, 0.01);
// Source : circulaire Unédic n° 2026-06 du 1er septembre 2026, fiche 8, exemple 1, p. 239 / 351 (micro-entreprise,
// vente) : « Allocations dues = (57 € x 30 j.) – [(1 500 € x 0,71) x 0,70] = 1 710 € – 745,50 € = 964,50 € » ;
// « Plafond = 3 042 € » non atteint (964,50 + 1 065 = 2 029,50). Avant conversion en jours (le moteur n'arrondit pas).
// https://s3.eusc-de-east-1.amazonaws.eu/unedic-eks-prod-jobs/unedic/circulars/PRE-CIRC-Circulaire_n2026-06_du_1er_septembre_2026.pdf
att("ARE maintenue, micro, CA abattu de 1 065 € (circulaire 2026-06)", chomage({ areMensuelle: 1710, moisRestants: 24, salaireAnterieur: 3042 }, 1065 * 12, areR, null).areMois, 964.50, 0.01);
// Même circulaire, fiche 7, exemples 1 et 2, p. 218 / 351 : la rémunération retenue est brute ; la fiche 8 (p. 234)
// applique « le même principe » aux activités non salariées (clé salaire = "brut" pour le président de SAS).
// Exemple 1 : « 1 710 € – (2 100 € x 0,70) = 1 710 € – 1 470 € = 240 € » ; 240 + 2 100 = 2 340 < 3 042.
att("ARE maintenue, 2 100 € bruts (circulaire 2026-06, fiche 7 ex. 1)", chomage({ areMensuelle: 1710, moisRestants: 24, salaireAnterieur: 3042 }, 2100 * 12, areR, null).areMois, 240, 0.01);
// Exemple 2 : « 675 € – (846 € x 0.70) = 675 € – 592,20 € = 82,80 € » ; 82,80 + 846 = 928,80 > 912,60 →
// « L'ARE due est limitée à 66,60 € (912,60 € – 846 €) ».
att("ARE maintenue, plafond du salaire de référence (circulaire 2026-06, fiche 7 ex. 2)", chomage({ areMensuelle: 675, moisRestants: 24, salaireAnterieur: 912.60 }, 846 * 12, areR, null).areMois, 66.60, 0.01);

// Dividendes : seule la part soumise aux cotisations des indépendants réduit l'ARE ; ceux du
// président de SAS n'en font pas partie. Source : circulaire Unédic n° 2026-06 du 1er septembre 2026,
// fiche 8, p. 235, note 1 (« Cette mesure concerne uniquement l'assiette des cotisations et contributions
// des assurés affiliés aux régimes des travailleurs indépendants »). SASU tout en dividendes, ARE 1 800 €,
// 20 mois : revenu retenu 0, ARE entière 1 800 €/mois, 21 600 € la 1re année (= plafond 60 % × 36 000).
{
  const cn = comparerNets({ categorie: "services", reglementee: false, associes: false, ca: 60000, charges: 20000,
    foyer: { autres: 0, couple: false, enfants: 0 }, capitalBase: 1000, acre: false,
    chomage: { areMensuelle: 1800, moisRestants: 20, salaireAnterieur: 3500 } });
  const dv = cn.find(x => x.cle === "dividendes").chomage;
  att("ARE, SASU en dividendes : revenu retenu nul", dv.revenuRetenu, 0, 0.001);
  att("ARE, SASU en dividendes : première année", dv.arePremiereAnnee, 21600, 0.01);
}

console.log("\n--- Indépendants et ACRE : paramètres du REGISTRE, montants publiés ---");
const tnsR = exiger("tns_cotisations"), passR = exiger("pass_annuel"), acreR = exiger("acre");
// Source : urssaf.fr, « Taux de cotisations - Artisan, commerçant et profession libérale non réglementée »
// (mis à jour le 27 février 2026), rubrique « Vos cotisations minimales », métropole : montants minimaux annuels
// 96 € (indemnités journalières), 967 € (retraite de base), 72 € (invalidité-décès), 120 € (formation
// professionnelle, commerçant). Revenu nul : seules ces cotisations sont dues.
// https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/taux-cotisations-ac-plnr.html
const tns0 = cotisationsIndependant(0, tnsR, passR).lignes;
const ligne0 = lib => tns0.find(l => l.libelle === lib).montant;
att("TNS, minimum indemnités journalières (URSSAF)", ligne0("Indemnités journalières"), 96, 0.5);
att("TNS, minimum retraite de base (URSSAF)", ligne0("Retraite de base"), 967, 0.5);
att("TNS, minimum invalidité-décès (URSSAF)", ligne0("Invalidité-décès"), 72, 0.5);
att("TNS, formation professionnelle commerçant (URSSAF)", ligne0("Contribution à la formation professionnelle (commerçant)"), 120, 0.5);
att("TNS, total à revenu nul (96 + 967 + 72 + 120)", cotisationsIndependant(0, tnsR, passR).total, 1255, 1);
// Source : brochure pratique IR 2026, impots.gouv (p. 185) — abattement de 26 %, minimum 829 € et maximum
// 61 230 € pour les revenus 2025 (PASS 2025 : 47 100 €, URSSAF). Abattement = bénéfice − assiette.
// https://www.impots.gouv.fr/www2/fichiers/documentation/brochure/ir_2026/pdf_som/11-bis_decla_fusion_fisc_183a196.pdf
const abat = (b, pass) => b - cotisationsIndependant(b, tnsR, pass).lignes.find(l => l.libelle === "Retraite de base").assiette;
att("Abattement minimum, revenus 2025 (impots.gouv)", abat(2000, 47100), 829, 0.5);
att("Abattement maximum, revenus 2025 (impots.gouv)", abat(400000, 47100), 61230, 0.5);
// Source : autoentrepreneur.urssaf.fr, « L'essentiel du statut », taux ACRE pour les débuts d'activité à compter
// du 1er juillet 2026 : 9,3 % (vente), 15,9 % (services BIC), 19,2 % (BNC).
// https://www.autoentrepreneur.urssaf.fr/portail/accueil/sinformer-sur-le-statut/lessentiel-du-statut.html
const mtR = exiger("micro_taux_cotisations");
att("ACRE micro vente (URSSAF)", acreMicro(1000, mtR.vente, 0.71, acreR.micro, passR).tauxReduit * 100, 9.3, 1e-6);
att("ACRE micro services BIC (URSSAF)", acreMicro(1000, mtR.services, 0.5, acreR.micro, passR).tauxReduit * 100, 15.9, 1e-6);
att("ACRE micro BNC (URSSAF)", acreMicro(1000, mtR.bnc, 0.34, acreR.micro, passR).tauxReduit * 100, 19.2, 1e-6);

console.log("\n--- Président de SAS : paramètres du REGISTRE ---");
// Aucun cas chiffré publié par une source officielle n'a été trouvé (le simulateur de l'URSSAF est une
// application non lue). Les contrôles ci-dessous appliquent des règles publiées à un salaire choisi.
const salR = exiger("assimile_salarie_cotisations");
const sal = brut => cotisationsSalaire(brut, salR, passR);
const ligneS = (brut, lib) => sal(brut).lignes.find(l => l.libelle === lib);
// Source : CSS art. D. 242-4, version en vigueur depuis le 1er janvier 2026 (Légifrance, LEGIARTI000053302465) :
// vieillesse 8,55 % (employeur) et 6,9 % (salarié) « dans la limite du plafond », 2,11 % et 0,40 % sur la totalité.
// https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006194382
att("Vieillesse plafonnée employeur, brut de 2 PASS (D. 242-4)", ligneS(2 * passR, "Vieillesse plafonnée (employeur)").montant, 0.0855 * passR, 0.01);
att("Vieillesse plafonnée salarié, brut de 2 PASS (D. 242-4)", ligneS(2 * passR, "Vieillesse plafonnée (salarié)").montant, 0.069 * passR, 0.01);
att("Vieillesse déplafonnée, brut de 2 PASS (D. 242-4)", ligneS(2 * passR, "Vieillesse déplafonnée (employeur)").montant + ligneS(2 * passR, "Vieillesse déplafonnée (salarié)").montant, 0.0251 * 2 * passR, 0.01);
// Source : URSSAF, « Taux de cotisations - Secteur privé » (CSG « sur 98,25 % du salaire brut dans la limite
// de 192 240 € en 2026 ») et service-public F2302 (« 98,25 % du salaire brut, dans la limite de 192 240 € 100 %
// au-delà de ce montant ») : assiette de la CSG pour un brut de 250 000 € = 192 240 × 98,25 % + 57 760.
// https://www.urssaf.fr/accueil/outils-documentation/taux-baremes/taux-cotisations-secteur-prive.html
att("Assiette CSG au-delà de 4 PASS (URSSAF, F2302)", ligneS(250000, "CSG déductible (salarié)").assiette, 192240 * 0.9825 + 57760, 0.01);
// Recalcul à la main ligne par ligne (note du registre, cinquième passe), PASS 2026 de 48 060 €.
att("Président, brut 30 000 € : part patronale (recalcul manuel)", sal(30000).employeur, 11622.60, 0.01);
att("Président, brut 30 000 € : part salariale (recalcul manuel)", sal(30000).salarie, 6259.275, 0.01);
att("Président, brut 80 000 € : part patronale (recalcul manuel)", sal(80000).employeur, 30653.754, 0.01);
att("Président, brut 80 000 € : part salariale (recalcul manuel)", sal(80000).salarie, 16423.314, 0.01);
// ACRE, art. D. 131-6-1 : quart des cotisations maladie, vieillesse et veuvage, allocations familiales.
const nmR = acreR.nonMicro, sA = sal(0.75 * passR).lignes;
att("ACRE président, brut 30 000 € (recalcul manuel)", acreNonMicro(30000, sal(30000).lignes, sA, nmR.lignesSalarie, nmR, passR), 2715.75, 0.01);
att("ACRE président, brut 40 000 € (recalcul manuel)", acreNonMicro(40000, sal(40000).lignes, sA, nmR.lignesSalarie, nmR, passR), 2188.8945, 0.01);

console.log(ko === 0 ? "\nTOUS LES CONTRÔLES PASSENT\n" : `\n${ko} CONTRÔLE(S) EN ÉCHEC\n`);
process.exit(ko === 0 ? 0 : 1);
