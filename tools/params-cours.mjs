/* params-cours.mjs — chiffres du cours reliés au registre.
   Usage (depuis la racine) :
     node tools/params-cours.mjs            contrôle : chaque chiffre marqué = registre
     node tools/params-cours.mjs --ecrire   réécrit les chiffres marqués d'après le registre

   Dans les fragments de cours, un chiffre issu du registre est balisé ainsi :
     <span data-param="pfu_global" data-chemin="standard" data-format="pct">31,4 %</span>
   — data-param   clé de params.js ; « a+b » pour une somme de deux paramètres
   — data-chemin  chemin dans `valeur` (« 1.jusqua » pour la 2e tranche d'un barème)
   — data-format  pct (31,4 %) · eur (100 000 €) · nombre (29 579) · decimal (0,314)
   — data-decalage  ajouté avant mise en forme (borne basse d'une tranche : jusqua + 1)
   — data-calcul  le chiffre entre dans un exemple chiffré : si le registre change, le
                  résultat de l'exemple doit être recalculé à la main (CLAUDE.md § 1.4).

   Le texte des fragments reste la source du site ET des PDF : il n'y a pas
   d'injection au chargement, qui modifierait un taux sans modifier le résultat
   de l'exemple qui l'emploie. Le contrôle est bloquant (branché sur audit.mjs) ;
   la réécriture liste ce qu'il reste à relire. */
import fs from "fs";
import { P, estUtilisable } from "../assets/js/params.js";

const DOSSIER = "data/cours/chapitres";
const RE = /<span ([^>]*data-param="[^"]+"[^>]*)>([^<]*)<\/span>/g;

const groupes = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
function nombre(v, decimales = 4) {
  const [e, d] = String(+v.toFixed(decimales)).split(".");
  return groupes(e) + (d ? "," + d : "");
}
const FORMATS = {
  pct: v => nombre(v * 100, 2) + " %",
  eur: v => nombre(v, 2) + " €",
  nombre: v => nombre(v, 2),
  decimal: v => nombre(v, 6)
};

const attr = (a, nom) => (a.match(new RegExp(`${nom}="([^"]*)"`)) || [])[1];

/** Valeur attendue pour une marque, ou une erreur expliquée. */
export function attendu(attrs) {
  const cles = attr(attrs, "data-param").split("+");
  const chemin = attr(attrs, "data-chemin");
  const fmt = attr(attrs, "data-format");
  if (!FORMATS[fmt]) return { erreur: `format inconnu « ${fmt} »` };
  let total = 0;
  for (const cle of cles) {
    if (!P[cle]) return { erreur: `clé inconnue « ${cle} »` };
    if (!estUtilisable(cle)) return { erreur: `« ${cle} » n'est pas vérifié : un chiffre non vérifié ne peut pas être cité` };
    let v = P[cle].valeur;
    for (const pas of chemin ? chemin.split(".") : []) v = v == null ? undefined : v[pas];
    if (typeof v !== "number") return { erreur: `« ${cle}${chemin ? ":" + chemin : ""} » ne désigne pas un nombre` };
    total += v;
  }
  total += Number(attr(attrs, "data-decalage") || 0);
  return { texte: FORMATS[fmt](total), calcul: /\bdata-calcul\b/.test(attrs) };
}

const norm = s => s.replace(/[  ]/g, " ").trim();

export function controler() {
  const ecarts = [];
  let marques = 0;
  for (const f of fs.readdirSync(DOSSIER).filter(f => f.endsWith(".html")).sort()) {
    const src = fs.readFileSync(`${DOSSIER}/${f}`, "utf8");
    for (const m of src.matchAll(RE)) {
      marques++;
      const a = attendu(m[1]);
      if (a.erreur) ecarts.push({ f, m, msg: a.erreur });
      else if (norm(m[2]) !== a.texte) ecarts.push({ f, m, msg: `« ${m[2]} » au lieu de « ${a.texte} »`, a });
    }
  }
  return { marques, ecarts };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ecrire = process.argv.includes("--ecrire");
  const { marques, ecarts } = controler();
  if (!ecrire) {
    for (const e of ecarts) console.log(`  ✗ ${e.f} : ${e.msg}`);
    console.log(ecarts.length
      ? `${ecarts.length} chiffre(s) du cours en écart avec le registre sur ${marques} — node tools/params-cours.mjs --ecrire`
      : `Chiffres du cours reliés au registre : ${marques}, tous conformes`);
    process.exit(ecarts.length ? 1 : 0);
  }
  const aRelire = [];
  const parFichier = {};
  for (const e of ecarts) {
    if (!e.a) { console.log(`  ✗ ${e.f} : ${e.msg} — non réécrit`); continue; }
    (parFichier[e.f] ??= []).push(e);
  }
  for (const [f, es] of Object.entries(parFichier)) {
    let src = fs.readFileSync(`${DOSSIER}/${f}`, "utf8");
    for (const e of es.sort((x, y) => y.m.index - x.m.index)) {
      const neuf = `<span ${e.m[1]}>${e.a.texte}</span>`;
      src = src.slice(0, e.m.index) + neuf + src.slice(e.m.index + e.m[0].length);
      console.log(`  ${e.a.calcul ? "⚠" : "✓"} ${f} : ${e.m[2]} → ${e.a.texte}${e.a.calcul ? "  (exemple chiffré : recalculer le résultat)" : ""}`);
      if (e.a.calcul) aRelire.push(f);
    }
    fs.writeFileSync(`${DOSSIER}/${f}`, src);
  }
  console.log(`\n${Object.values(parFichier).flat().length} chiffre(s) réécrit(s).`);
  if (aRelire.length) console.log(`Exemples à recalculer à la main : ${[...new Set(aRelire)].join(", ")}.`);
  console.log("Relire chaque phrase modifiée (une date ou une formulation peut ne plus convenir),"
    + " puis régénérer les PDF : python3 tools/build-pdf.py");
}
