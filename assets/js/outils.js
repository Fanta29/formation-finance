/* outils.js — quatre simulateurs. Chaque résultat est décomposé étape par étape
   et porte le cartouche des paramètres utilisés. */
import { chrome, $, eur, eur2, pct, sourceTag, alerte, millesime } from "./ui.js";
import { impotRevenu, dividendes, plusValueImmo, societeDividendes, microEntreprise,
  comparerNets, parts, tmi } from "./calculs.js";
import { P, exiger, estUtilisable, MILLESIME } from "./params.js";

/* Chiffres cités dans les libellés : tous lus dans le registre. Un paramètre
   encore « à vérifier » donne une formulation sans chiffre. */
const fraisPro = estUtilisable("ir_abattement_frais_pro")
  ? `Après déduction forfaitaire de ${pct(exiger("ir_abattement_frais_pro").taux)} pour frais professionnels et charges déductibles`
  : "Après déduction pour frais professionnels et charges déductibles";
import { orienter, nonRetenues } from "./statuts.js";

chrome();

$("#app").innerHTML = `
  <div class="lede">
    <p class="eyebrow">Simulateurs</p>
    <p class="h">Quatre simulateurs, montrés étape par étape</p>
    <p>Ces outils servent à comprendre la mécanique, pas à produire une déclaration.
       Ils ne traitent que les cas généraux : les situations particulières sont signalées
       sous chaque résultat. Pour un chiffre officiel, utilisez le simulateur de la DGFiP.</p>
  </div>

  <!-- ------------------------------------------------------------- IR -->
  <section class="card" id="sec-ir">
    <p class="eyebrow">Simulateur 1</p>
    <h2 style="margin-top:0">Impôt sur le revenu</h2>
    <p>Barème progressif appliqué au quotient familial, plafonnement de l'avantage lié aux
       enfants, puis décote.</p>
    <div class="form-grid">
      <div>
        <label for="ir-rni">Revenu net imposable du foyer
          <span class="hint">${fraisPro}</span></label>
        <input type="number" id="ir-rni" value="45000" min="0" step="100">
      </div>
      <div>
        <label for="ir-sit">Situation</label>
        <select id="ir-sit">
          <option value="0">Célibataire, divorcé ou veuf</option>
          <option value="1">Marié ou pacsé (imposition commune)</option>
        </select>
      </div>
      <div>
        <label for="ir-enf">Enfants à charge exclusive</label>
        <input type="number" id="ir-enf" value="0" min="0" max="10" step="1">
      </div>
    </div>
    <button class="btn" id="ir-go" style="margin-top:12px">Calculer l'impôt</button>
    <div id="ir-out"></div>
  </section>

  <!-- ----------------------------------------------------- Dividendes -->
  <section class="card" id="sec-div">
    <p class="eyebrow">Simulateur 2</p>
    <h2 style="margin-top:0">Dividendes : flat tax ou barème ?</h2>
    <p>L'option pour le barème est globale et annuelle : elle vaut pour l'ensemble des revenus
       de capitaux mobiliers du foyer. Ce comparateur ne traite qu'un dividende isolé.</p>
    <div class="form-grid">
      <div>
        <label for="dv-brut">Dividende brut perçu</label>
        <input type="number" id="dv-brut" value="20000" min="0" step="100">
      </div>
      <div>
        <label for="dv-tmi">Taux marginal d'imposition du foyer
          <span class="hint">Celui qui s'appliquerait au dividende</span></label>
        <select id="dv-tmi">${exiger("ir_bareme").map((t, i) =>
          `<option value="${t.taux}"${i === 2 ? " selected" : ""}>${pct(t.taux)}</option>`).join("")}</select>
      </div>
    </div>
    <button class="btn" id="dv-go" style="margin-top:12px">Comparer</button>
    <div id="dv-out"></div>
  </section>

  <!-- ------------------------------------------------ Plus-value immo -->
  <section class="card" id="sec-pv">
    <p class="eyebrow">Simulateur 3</p>
    <h2 style="margin-top:0">Plus-value immobilière</h2>
    <p>Résidence secondaire ou bien locatif. La résidence principale est exonérée et n'a pas
       à être simulée.</p>
    <div class="form-grid">
      <div><label for="pv-vente">Prix de vente</label>
        <input type="number" id="pv-vente" value="290000" min="0" step="1000"></div>
      <div><label for="pv-fv">Frais supportés par le vendeur
          <span class="hint">Diagnostics, mainlevée…</span></label>
        <input type="number" id="pv-fv" value="0" min="0" step="100"></div>
      <div><label for="pv-achat">Prix d'achat</label>
        <input type="number" id="pv-achat" value="180000" min="0" step="1000"></div>
      <div><label for="pv-annees">Années de détention
          <span class="hint">Révolues, de date à date</span></label>
        <input type="number" id="pv-annees" value="14" min="0" max="60" step="1"></div>
      <div><label for="pv-travaux">Travaux justifiés
          <span class="hint">Laisser vide pour le forfait légal</span></label>
        <input type="number" id="pv-travaux" placeholder="forfait" min="0" step="1000"></div>
      <div><label for="pv-frais">Frais d'acquisition réels
          <span class="hint">Laisser vide pour le forfait légal</span></label>
        <input type="number" id="pv-frais" placeholder="forfait" min="0" step="1000"></div>
    </div>
    <label class="check"><input type="checkbox" id="pv-bati" checked>
      <span>Immeuble bâti (condition du forfait travaux)</span></label>
    <button class="btn" id="pv-go" style="margin-top:12px">Calculer la plus-value</button>
    <div id="pv-out"></div>
  </section>

  <!-- ---------------------------------------------- Forme d'entreprise -->
  <section class="card" id="sec-statut">
    <p class="eyebrow">Simulateur 4</p>
    <h2 style="margin-top:0">Quelle forme pour créer votre entreprise ?</h2>
    <p>Micro-entreprise, entreprise individuelle au réel, EURL, SASU, SARL ou SAS — et, quand votre
       projet les appelle, portage salarial, société d'exercice libéral, SCP, SCOP, SA, SCI,
       association ou formes agricoles : décrivez votre projet et votre situation, le simulateur
       indique pour chaque forme ce qui joue pour et contre vous. C'est une grille de lecture pour préparer un rendez-vous avec un
       expert-comptable, pas un conseil : il ne choisit pas à votre place.</p>

    <p class="form-sep">Le projet</p>
    <div class="form-grid">
      <div>
        <label for="st-act">Nature de l'activité</label>
        <select id="st-act">
          <option value="vente">Vente de marchandises (BIC)</option>
          <option value="services" selected>Prestations de services commerciales ou artisanales (BIC)</option>
          <option value="bnc">Profession libérale non réglementée (BNC)</option>
          <option value="reglementee">Profession libérale réglementée (ordre professionnel)</option>
          <option value="agricole">Activité agricole</option>
          <option value="immobilier">Détenir et louer nu un bien immobilier</option>
          <option value="nonlucratif">Projet sans but lucratif (culturel, sportif, social…)</option>
        </select>
      </div>
      <div>
        <label for="st-ca">Chiffre d'affaires annuel prévu
          <span class="hint">Hors taxes, en régime de croisière</span></label>
        <input type="number" id="st-ca" value="60000" min="0" step="1000">
      </div>
      <div>
        <label for="st-charges">Charges annuelles prévues
          <span class="hint">Achats, loyers, matériel… hors votre rémunération</span></label>
        <input type="number" id="st-charges" value="12000" min="0" step="500">
      </div>
      <div>
        <label for="st-net">Revenu que vous voulez en tirer
          <span class="hint">Par an, net en poche ; à plusieurs, pour l'ensemble des associés</span></label>
        <input type="number" id="st-net" value="30000" min="0" step="1000">
      </div>
      <div>
        <label for="st-assoc">Fondateurs</label>
        <select id="st-assoc">
          <option value="0">Je crée seul</option>
          <option value="1">Nous sommes plusieurs associés</option>
        </select>
      </div>
      <div>
        <label for="st-capital">Capital, primes et comptes courants d'associé
          <span class="hint">Apports prévus ; sert au calcul des dividendes du gérant d'EURL</span></label>
        <input type="number" id="st-capital" value="1000" min="0" step="500">
      </div>
      <div>
        <label for="st-clients">Vos clients</label>
        <select id="st-clients">
          <option value="part">Surtout des particuliers</option>
          <option value="pro">Surtout des entreprises</option>
          <option value="mixte">Les deux</option>
        </select>
      </div>
    </div>
    <div class="checks">
      <label class="check"><input type="checkbox" id="st-invest">
        <span>J'envisage de faire entrer des investisseurs au capital</span></label>
      <label class="check"><input type="checkbox" id="st-reserve">
        <span>Je veux laisser une partie des bénéfices dans l'entreprise pour la développer</span></label>
      <label class="check"><input type="checkbox" id="st-lourd">
        <span>L'activité demande des investissements, du stock ou un emprunt</span></label>
      <label class="check"><input type="checkbox" id="st-coop">
        <span>Les salariés doivent détenir la majorité du capital et des voix (projet coopératif)</span></label>
      <label class="check"><input type="checkbox" id="st-public">
        <span>Le projet vise de nombreux actionnaires, voire une cotation en bourse</span></label>
    </div>

    <p class="form-sep">Votre situation</p>
    <div class="form-grid">
      <div>
        <label for="st-autres">Autres revenus nets imposables du foyer
          <span class="hint">Par an, hors projet ; 0 si aucun</span></label>
        <input type="number" id="st-autres" value="0" min="0" step="1000">
      </div>
      <div>
        <label for="st-couple">Situation du foyer</label>
        <select id="st-couple">
          <option value="0">Célibataire, divorcé ou veuf</option>
          <option value="1">Marié ou pacsé (imposition commune)</option>
        </select>
      </div>
      <div>
        <label for="st-enfants">Enfants à charge</label>
        <input type="number" id="st-enfants" value="0" min="0" max="10" step="1">
      </div>
    </div>
    <div class="checks">
      <label class="check"><input type="checkbox" id="st-complement">
        <span>Le projet complète un emploi salarié que je conserve</span></label>
      <label class="check"><input type="checkbox" id="st-are">
        <span>Je perçois l'allocation chômage (ARE)</span></label>
      <label class="check"><input type="checkbox" id="st-acre">
        <span>Je compte demander l'ACRE (exonération de début d'activité)</span></label>
      <label class="check"><input type="checkbox" id="st-protection">
        <span>Une protection sociale étendue (retraite, prévoyance) est une priorité</span></label>
      <label class="check"><input type="checkbox" id="st-salarie">
        <span>Je préférerais rester salarié plutôt que créer une entreprise</span></label>
    </div>
    <div class="form-grid" id="st-are-detail" style="display:none">
      <div>
        <label for="st-are-mois">Allocation mensuelle actuelle
          <span class="hint">Montant de l'ARE perçu par mois</span></label>
        <input type="number" id="st-are-mois" value="1500" min="0" step="50">
      </div>
      <div>
        <label for="st-are-salaire">Ancien salaire mensuel brut
          <span class="hint">Celui qui a servi au calcul de l'ARE ; 0 si inconnu</span></label>
        <input type="number" id="st-are-salaire" value="0" min="0" step="100">
      </div>
      <div>
        <label for="st-are-reste">Droits restants
          <span class="hint">En mois, à la date de création</span></label>
        <input type="number" id="st-are-reste" value="18" min="0" max="48" step="1">
      </div>
    </div>
    <button class="btn" id="st-go" style="margin-top:16px">Comparer les formes</button>
    <div id="st-out"></div>
  </section>`;



const lignes = arr => `<ul class="steps">${arr.map(([l, v, cls]) =>
  `<li class="${cls || ""}"><span class="lbl">${l}</span><span class="val">${v}</span></li>`).join("")}</ul>`;

const bloc = (titre, valeur, corps, sources, notes = "") => `
  <div class="result">
    <div class="head"><span class="k">${titre}</span><span class="v">${valeur}</span></div>
    ${corps}
  </div>${notes}${sources}${sources ? millesime() : ""}`;

/* ------------------------------------------------------------------ IR --- */
$("#ir-go").onclick = () => {
  const rni = Number($("#ir-rni").value) || 0;
  const couple = $("#ir-sit").value === "1";
  const enfants = Math.max(0, Number($("#ir-enf").value) || 0);
  const r = impotRevenu(rni, couple, enfants);

  const l = [
    ["Nombre de parts", r.parts.toLocaleString("fr-FR")],
    ["Quotient familial (revenu ÷ parts)", eur(r.quotient)],
    ["Impôt calculé avec les parts", eur2(r.impotAvecParts)]
  ];
  if (enfants > 0) {
    l.push(["Impôt sans les enfants à charge", eur2(r.impotSansEnfants)]);
    l.push(["Avantage procuré par les enfants", eur2(r.avantage)]);
    l.push([`Plafond de l'avantage (${(r.plafond / P.ir_plafond_qf_demi_part.valeur)} demi-parts)`, eur2(r.plafond)]);
    l.push([r.plafonne ? "Avantage plafonné : impôt retenu" : "Avantage non plafonné", eur2(r.impotBrut)]);
  }
  l.push(["Impôt brut", eur2(r.impotBrut)]);
  l.push(["Décote", r.decote > 0 ? "− " + eur2(r.decote) : "aucune"]);
  l.push(["Impôt net", eur2(r.net), "total"]);
  l.push(["Taux marginal", pct(r.tmi)]);
  l.push(["Taux moyen", pct(r.tauxMoyen)]);

  $("#ir-out").innerHTML = bloc("Impôt net dû", eur(r.net), lignes(l),
    sourceTag("ir_bareme", "ir_parts", "ir_plafond_qf_demi_part", "ir_decote", "ir_abattement_frais_pro"),
    alerte(`<b>Ce que ce calcul ne fait pas.</b> Il ignore les réductions et crédits d'impôt,
      la contribution exceptionnelle sur les hauts revenus, les revenus soumis au PFU, et les
      situations particulières (parent isolé, garde alternée, invalidité, ancien combattant),
      qui relèvent de l'article 195 du CGI et de plafonds spécifiques.`));
};

/* ---------------------------------------------------------- Dividendes --- */
$("#dv-go").onclick = () => {
  const brut = Number($("#dv-brut").value) || 0;
  const t = Number($("#dv-tmi").value);
  const r = dividendes(brut, t);
  const mieux = r.gagnant === "bareme" ? "Le barème" : "Le PFU";

  $("#dv-out").innerHTML = bloc(
    "Option la moins coûteuse", `${mieux} · ${eur(r.ecart)} d'écart`,
    lignes([
      ["Prélèvements sociaux (identiques dans les deux cas)", eur2(r.ps)],
      [`PFU — impôt sur le revenu (${pct(exiger("pfu_part_ir"))})`, eur2(r.pfu.ir)],
      ["PFU — coût total", eur2(r.pfu.total)],
      ["PFU — taux effectif", pct(r.pfu.taux)],
      [`Barème — base après abattement de ${pct(exiger("dividendes_abattement"))}`, eur2(r.bareme.base)],
      [`Barème — impôt au taux marginal de ${pct(t)}`, eur2(r.bareme.ir)],
      ["Barème — économie liée à la CSG déductible (année suivante)", "− " + eur2(r.bareme.economieCsg)],
      ["Barème — coût total", eur2(r.bareme.total)],
      ["Barème — taux effectif", pct(r.bareme.taux)],
      [`Avantage de l'option « ${r.gagnant === "bareme" ? "barème" : "PFU"} »`, eur2(r.ecart), "total"]
    ]),
    sourceTag("pfu_part_ir", "ps_taux_standard", "dividendes_abattement", "csg_deductible"),
    alerte(`<b>Deux approximations à connaître.</b> L'économie liée à la CSG déductible est
      obtenue l'année suivante et au taux marginal de cette année-là, qui peut différer.
      Par ailleurs l'option pour le barème (case 2OP) est <em>globale</em> : elle emporte tous
      les revenus de capitaux mobiliers et plus-values du foyer, alors que ce comparateur
      raisonne sur un dividende isolé.`));
};

/* ---------------------------------------------------- Plus-value immo --- */
$("#pv-go").onclick = () => {
  const vide = s => $(s).value === "" ? null : Number($(s).value);
  const r = plusValueImmo({
    prixCession: Number($("#pv-vente").value) || 0,
    fraisVente: Number($("#pv-fv").value) || 0,
    prixAcquisition: Number($("#pv-achat").value) || 0,
    fraisAcquisition: vide("#pv-frais"),
    travaux: vide("#pv-travaux"),
    annees: Math.max(0, Number($("#pv-annees").value) || 0),
    bati: $("#pv-bati").checked
  });

  if (r.nulle) {
    $("#pv-out").innerHTML = bloc("Résultat", "Aucune plus-value",
      lignes([
        ["Prix de cession net", eur2(r.cession)],
        ["Prix d'acquisition corrigé", eur2(r.acquisition)],
        ["Résultat", eur2(r.brute), "total"]
      ]), "",
      alerte(`<b>Moins-value.</b> Une moins-value immobilière n'est en principe ni imputable
        ni reportable (CGI art. 150 VD).`));
    return;
  }

  const notes = [];
  if (r.forfaitFraisApplique) notes.push(`forfait de frais d'acquisition de ${pct(exiger("pvimmo_forfait_frais_acquisition"))} appliqué`);
  if (r.forfaitTravauxApplique) notes.push(`forfait travaux de ${pct(exiger("pvimmo_forfait_travaux"))} appliqué`);

  $("#pv-out").innerHTML = bloc("Impôt total", eur(r.total),
    lignes([
      ["Prix de cession net des frais", eur2(r.cession)],
      ["Frais d'acquisition retenus", eur2(r.frais)],
      ["Travaux retenus", eur2(r.travaux)],
      ["Prix d'acquisition corrigé", eur2(r.acquisition)],
      ["Plus-value brute", eur2(r.brute)],
      ["Abattement pour durée de détention — IR", pct(r.abIR)],
      ["Plus-value nette imposable à l'IR", eur2(r.netteIR)],
      [`Impôt sur le revenu (${pct(exiger("pvimmo_taux_ir"))})`, eur2(r.impotIR)],
      ["Abattement pour durée de détention — prélèvements sociaux", pct(r.abPS)],
      ["Plus-value nette soumise aux prélèvements sociaux", eur2(r.nettePS)],
      [`Prélèvements sociaux (${pct(exiger("ps_taux_maintenu"))})`, eur2(r.impotPS)],
      ["Impôt total", eur2(r.total), "total"],
      ["Taux effectif sur la plus-value brute", pct(r.tauxEffectif)]
    ]),
    sourceTag("pvimmo_taux_ir", "ps_taux_maintenu", "pvimmo_abattement_ir",
      "pvimmo_abattement_ps", "pvimmo_forfait_frais_acquisition", "pvimmo_forfait_travaux",
      "pvimmo_forfait_travaux_duree", "pvimmo_surtaxe_seuil", "pvimmo_exoneration_cession"),
    (notes.length ? alerte(`<b>Forfaits appliqués :</b> ${notes.join(", ")}.`) : "") +
    (r.surtaxeApplicable === true
      ? alerte(`<b>Résultat incomplet.</b> La plus-value nette imposable dépasse
          ${eur(exiger("pvimmo_surtaxe_seuil"))} : la taxe sur les plus-values élevées (CGI art.
          1609 nonies G) est due en plus. Son barème n'a pas encore été vérifié tranche par tranche,
          il n'est donc pas intégré — le montant affiché sous-estime l'impôt réellement dû.`)
      : r.surtaxeApplicable === null
        ? alerte(`<b>Résultat peut-être incomplet.</b> Au-delà d'un certain montant de plus-value nette
            imposable, la taxe sur les plus-values élevées (CGI art. 1609 nonies G) s'ajoute. Son
            seuil et son barème ne sont pas encore vérifiés au registre : elle n'est ni détectée
            ni calculée ici.`)
        : "") +
    alerte(`<b>Hors champ de ce calcul.</b> Exonérations (résidence principale, cession
      ${estUtilisable("pvimmo_exoneration_cession")
        ? `n'excédant pas ${eur(exiger("pvimmo_exoneration_cession"))}`
        : "de faible montant"}, retraités sous conditions), abattements exceptionnels en zone
      tendue, régime des non-résidents, biens détenus en LMNP avec réintégration des
      amortissements, et cessions de terrains à bâtir.`));
};

/* ---------------------------------------------- Forme d'entreprise --- */
const CHIP = { priorite: "ok", envisageable: "neutre", moins: "warn", exclue: "todo" };
const puces = arr => arr.map(t => `<li>${t}</li>`).join("");
const NC = "à vérifier";   // paramètre non confirmé : aucun chiffre affiché

const TVA = {
  part: `Face à des particuliers, la <b>franchise en base de TVA</b> — ouverte à toute forme
    d'entreprise sous un seuil de chiffre d'affaires — permet de facturer sans TVA, donc moins
    cher ou avec une meilleure marge. En contrepartie, la TVA payée sur vos achats n'est pas
    récupérable.`,
  pro: `Vos clients professionnels récupèrent en principe la TVA : vous y assujettir ne renchérit
    pas vos prix pour eux, et vous permet de récupérer celle de vos achats. La
    <b>franchise en base de TVA</b> présente alors peu d'intérêt.`,
  mixte: `Avec une clientèle mixte, la <b>franchise en base de TVA</b> avantage vos prix auprès des
    particuliers mais vous prive de la récupération de la TVA sur vos achats ; vos clients
    professionnels, eux, y sont indifférents.`
};

function carteForme(f) {
  let situation;
  if (f.exclue) {
    situation = `<h4>Pourquoi elle ne convient pas</h4><ul class="contre"><li>${f.exclue}</li></ul>`;
  } else if (f.pour.length || f.contre.length) {
    situation = `<h4>Dans votre situation</h4>`
      + (f.pour.length ? `<ul class="pour">${puces(f.pour)}</ul>` : "")
      + (f.contre.length ? `<ul class="contre">${puces(f.contre)}</ul>` : "");
  } else {
    situation = `<h4>Dans votre situation</h4>
      <p class="regime">Aucun de vos critères ne la favorise ni ne la pénalise particulièrement.</p>`;
  }
  return `<article class="statut${f.exclue ? " exclue" : ""}">
    <div class="tete"><h3>${f.nom}</h3><span class="chip ${CHIP[f.verdict]}">${f.verdictLabel}</span></div>
    <p class="sous">${f.sous}</p>
    <p class="resume">${f.resume}</p>
    <p class="regime"><b>Impôt :</b> ${f.fiscal}</p>
    <p class="regime"><b>Protection sociale :</b> ${f.social}</p>
    ${situation}
    <details><summary>Avantages et inconvénients en général</summary>
      <div class="cols"><ul class="pour">${puces(f.avantages)}</ul><ul class="contre">${puces(f.inconvenients)}</ul></div>
    </details>
  </article>`;
}

$("#st-are").onchange = () => { $("#st-are-detail").style.display = $("#st-are").checked ? "" : "none"; };

$("#st-go").onclick = () => {
  const val = s => Math.max(0, Number($(s).value) || 0);
  const activite = $("#st-act").value;
  const ca = val("#st-ca"), charges = val("#st-charges"), net = val("#st-net");
  const benefice = ca - charges;
  /* Le foyer : ses autres revenus fixent le taux marginal hors projet, et
     servent à calculer l'impôt supplémentaire que provoque le projet. */
  const foyer = { autres: val("#st-autres"), couple: $("#st-couple").value === "1",
    enfants: Math.min(10, Math.floor(val("#st-enfants"))) };
  /* Taux marginal atteint une fois le bénéfice du projet ajouté aux autres
     revenus : c'est lui qui se compare au taux réduit de l'IS. */
  const tauxTmi = tmi((foyer.autres + Math.max(0, ca - charges)) / parts(foyer).total);
  const reduit = exiger("is_taux_reduit"), normal = exiger("is_taux_normal");

  /* Le chiffrage micro et le scénario « société à l'IS » ne valent que pour
     une activité commerciale ou libérale. */
  const entreprise = ["vente", "services", "bnc", "reglementee"].includes(activite);
  const m = entreprise
    ? microEntreprise(activite === "reglementee" ? "bnc" : activite, ca, charges)
    : { tauxCharges: ca > 0 ? charges / ca : null };
  const liste = orienter({
    activite,
    associes: $("#st-assoc").value === "1",
    investisseurs: $("#st-invest").checked,
    reserve: $("#st-reserve").checked,
    investit: $("#st-lourd").checked,
    complement: $("#st-complement").checked,
    are: $("#st-are").checked,
    protection: $("#st-protection").checked,
    tmiHaute: tauxTmi > reduit.taux,
    besoinNet: net > benefice,
    salarie: $("#st-salarie").checked,
    coop: $("#st-coop").checked,
    public: $("#st-public").checked
  }, m);

  const prioritaires = liste.filter(f => f.verdict === "priorite").map(f => f.nom);
  const tete = prioritaires.length ? prioritaires.join(" · ") : "aucune ne se détache";
  const associes = $("#st-assoc").value === "1";
  /* Profession réglementée : le régime micro-social n'est ouvert qu'aux
     professionnels relevant de certaines caisses ; les cotisations (et donc le
     versement libératoire, qui suppose le micro-social) ne se chiffrent pas ici. */
  const caisse = activite === "reglementee";

  /* --- ce qui se chiffre avec les paramètres vérifiés --- */
  const chiffres = [
    ["Chiffre d'affaires prévu", eur(ca)],
    ["Charges prévues", "− " + eur(charges)],
    ["Bénéfice avant rémunération, cotisations et impôts", eur(benefice), "total"],
    ["Part des charges dans le chiffre d'affaires", m.tauxCharges === null ? "—" : pct(m.tauxCharges)]
  ];

  const micro = [
    ["Plafond du régime micro pour votre activité", m.seuil === null ? NC
      : `${eur(m.seuil)} · ${m.depasseSeuil ? "dépassé" : "respecté"}`],
    ["Abattement forfaitaire pour frais", m.abattement === null ? NC : pct(m.abattement)],
    ["Bénéfice imposable forfaitaire", m.baseImposable === null ? NC : eur(m.baseImposable)],
    ["Cotisations sociales sur le chiffre d'affaires", caisse ? "selon votre caisse"
      : m.cotisations === null ? NC : eur(m.cotisations)],
    ["Versement libératoire, si vous y avez droit", caisse ? "selon votre caisse"
      : m.versementLiberatoire === null ? NC : eur(m.versementLiberatoire)],
    ["Seuil de la franchise en base de TVA", m.seuilTva === null ? NC
      : `${eur(m.seuilTva)} · ${m.depasseTva ? "dépassé" : "respecté"}`]
  ];

  /* --- net en poche, forme par forme --- */
  let garde = "";
  if (entreprise) {
    const avecAre = $("#st-are").checked;
    const nets = comparerNets({ categorie: activite === "reglementee" ? "bnc" : activite,
      reglementee: caisse, associes, ca, charges, foyer, capitalBase: val("#st-capital"),
      acre: $("#st-acre").checked,
      chomage: avecAre ? { areMensuelle: val("#st-are-mois"), moisRestants: val("#st-are-reste"),
        salaireAnterieur: val("#st-are-salaire") } : null });
    const chiffres = nets.filter(n => n.net !== null).map(n => n.net);
    const ecart = chiffres.length > 1 ? Math.max(...chiffres) - Math.min(...chiffres) : null;
    const nom = n => n.sousTitre ? `${n.nom} (${n.sousTitre})` : n.nom;
    const details = nets.filter(n => n.net !== null).map(n => `<h4>${nom(n)}</h4>${lignes([
      ["Bénéfice avant rémunération", eur(benefice)],
      ...n.detail.map(([l, v]) => [l, "− " + eur2(v)]),
      ["Net en poche", eur2(n.net), "total"],
      ...n.variantes.map(([l, v]) => [l, v === null ? NC : (l.startsWith("Cotisations") ? "+ " : "") + eur2(v)])
    ])}${n.repartition ? `<p class="muted">Autres répartitions : ${n.repartition.points.map(p =>
      `${Math.round(p.r * 100)} % → ${eur(p.net)}`).join(" · ")}</p>` : ""}`).join("");
    let blocChomage = "";
    if (avecAre) {
      const avec = nets.filter(n => n.net !== null);
      const arce = avec.map(n => n.chomage?.arce).find(v => v != null) ?? null;
      const ch = avec.find(n => n.chomage && !n.chomage.manque)?.chomage;
      const areP = ch ? exiger("are_cumul") : null;
      const lignesAre = avec.map(n => !n.chomage || n.chomage.manque
        ? [`${nom(n)} — ARE maintenue la première année`, NC]
        : [`${nom(n)} — ARE maintenue la première année (${eur(n.chomage.areMois)} par mois)`,
            eur(n.chomage.arePremiereAnnee)]);
      const plafonne = ch && ch.plafondDroits !== null;
      const finPlafond = avec.map(n => n.chomage).filter(c => c && !c.manque && c.moisAvantMaximum !== null
        && c.moisAvantMaximum <= val("#st-are-reste"));
      blocChomage = `<h3>ARE maintenue ou ARCE : comparer avant de choisir</h3>
        <p class="muted">Les deux voies s'excluent : on garde l'allocation chaque mois, réduite selon
          les revenus de l'activité, ou on demande une partie des droits restants en capital.</p>
        <div class="result">
          <div class="head"><span class="k">Allocation chômage selon la voie choisie</span>
            <span class="v">ARE ou ARCE</span></div>
          ${lignes(lignesAre.concat([
            [arce === null ? "ARCE, quelle que soit la forme"
              : `ARCE, quelle que soit la forme (deux versements de ${eur(arce / 2)})`,
              arce === null ? NC : eur(arce), "total"],
            ...(ch ? [[plafonne ? "ARE maintenue, au plus, toutes années confondues"
              : "ARE maintenue, au plus : vos droits restants", eur(ch.areMaximum)]] : [])
          ]))}
        </div>
        ${ch ? alerte(`<b>Comment se lisent ces montants.</b> L'ARE maintenue est diminuée de
          ${pct(areP.tauxDeduction)} du revenu d'activité que France Travail retient pour chaque forme :
          elle tombe à zéro dès que ce revenu atteint ${eur(ch.revenuAnnulant)} par mois. Sont retenus
          le chiffre d'affaires après abattement en micro-entreprise, le bénéfice de l'indépendant, le
          salaire brut du président de SAS ou de SASU et, parmi les dividendes, la seule part soumise
          aux cotisations des indépendants : les dividendes d'un président de SAS ou de SASU ne
          réduisent donc pas l'ARE. L'ARCE ne
          dépend pas du revenu : la moitié est versée au démarrage, l'autre six mois plus tard si
          l'activité se poursuit.${plafonne ? ` Le cumul de l'ARE est plafonné à ${eur(ch.plafondDroits)}
          pour des droits ouverts après une fin de contrat récente (voir le registre) : l'ARE maintenue
          ne peut alors verser au total guère plus que l'ARCE, mais elle le fait mois par mois, et
          seulement tant que le revenu reste sous ce seuil.` : ""}${finPlafond.length ? ` Au rythme
          calculé, ce maximum serait atteint au bout de ${finPlafond.map(c =>
            Math.ceil(c.moisAvantMaximum)).filter((v, k, a) => a.indexOf(v) === k).join(" ou ")} mois selon la forme.` : ""}`) : ""}
        ${alerte(`<b>Ce qui fait pencher d'un côté ou de l'autre.</b> Un revenu d'activité faible ou
          incertain les premiers mois rapproche l'ARE maintenue de l'allocation entière et garde une
          rentrée chaque mois. Un revenu qui dépasse vite le seuil ci-dessus réduit l'ARE à peu de chose,
          voire à rien : l'ARCE permet alors de percevoir une partie des droits. Elle convient aussi à
          un projet qui a besoin d'un apport au démarrage. L'ARCE met fin au versement mensuel, suppose
          d'avoir obtenu l'ACRE et, selon France Travail, est imposable, ce que ce calcul n'intègre pas.
          ${$("#st-acre").checked ? "" : "Cochez « Je compte demander l'ACRE » pour voir aussi son effet sur vos cotisations. "}Ces
          éléments sont généraux : le choix vous appartient et se fait avec France Travail.`)}
        ${alerte(`<b>Limites.</b> ${ch ? (ch.plafondSalaireApplique
            ? "L'ARE et le revenu du mois ne dépassent pas votre ancien salaire. "
            : "Le plafond lié à votre ancien salaire n'est pas appliqué faute de montant saisi. ") : ""}France
          Travail convertit ensuite le montant en jours indemnisés, d'où de légers écarts. Le calcul
          suppose un revenu régulier d'un mois à l'autre ; pour un indépendant, il retient le bénéfice
          fiscal, comme la circulaire de l'Unédic, alors que l'assiette des cotisations est désormais
          plus basse : si France Travail retenait cette assiette, l'ARE serait plus élevée ; la reprise des droits non consommés en cas
          d'arrêt de l'activité n'est pas modélisée. « À vérifier » signale une forme dont le revenu
          retenu par France Travail n'est pas encore au registre vérifié du site.`)}`;
    }
    garde = `<h3>Ce que vous gardez</h3>
      <p class="muted">Net en poche estimé sur un an, si tout le bénéfice prévu (${eur(benefice)}) est
        prélevé, une fois payés les cotisations sociales et le supplément d'impôt de votre foyer.${associes
        ? " À plusieurs, le chiffrage est établi comme si un seul associé dirigeant percevait l'ensemble ; il donne un ordre de grandeur, pas la part de chacun."
        : ""}</p>
      <div class="result">
        <div class="head"><span class="k">Net en poche par an, selon la forme</span>
          <span class="v">${ecart === null ? "chiffrage partiel" : "écart de " + eur(ecart)}</span></div>
        ${lignes(nets.map(n => [nom(n), n.net === null ? n.raison : eur(n.net)]))}
      </div>
      ${details ? `<details class="nets"><summary>Détail des calculs</summary>${details}</details>` : ""}
      ${alerte(`<b>Ce que le net ne dit pas.</b> Les cotisations d'un indépendant ou d'un salarié
        ouvrent des droits (retraite, indemnités journalières) ; des dividendes n'en ouvrent aucun.
        Un net plus élevé peut donc cacher une protection plus faible. Le salaire du président de SASU
        n'ouvre pas droit à l'assurance chômage. La « meilleure répartition » est celle qui maximise le
        net de l'année, sans tenir compte des droits sociaux ni de l'intérêt de laisser des bénéfices
        en réserve ; elle n'est pas une recommandation. L'ACRE n'est appliquée qu'aux formes « tout en
        rémunération » et à la micro-entreprise ; pour un indépendant, le revenu comparé au plafond de
        la sécurité sociale est pris égal au résultat fiscal, le texte ne précisant pas s'il s'entend
        avant ou après l'abattement d'assiette des indépendants. Le salaire du président est calculé
        pour une société de moins de onze salariés, hors Alsace-Moselle, avec le taux d'accidents du
        travail d'une activité de bureau et la prévoyance des cadres au minimum conventionnel ; il ne
        compte ni mutuelle, ni versement mobilité, ni la CSG-CRDS éventuellement due sur la cotisation
        patronale de prévoyance${caisse
          ? ". En société d'exercice libéral, une partie des dividendes peut supporter des cotisations"
          : ""}.`)}
      ${blocChomage}`;
  }

  let societe = "";
  if (entreprise && benefice > 0) {
    const sd = societeDividendes(benefice, net);
    societe = `<div class="result">
      <div class="head"><span class="k">Société à l'IS · dirigeant payé uniquement en dividendes</span>
        <span class="v">${sd.suffisant ? eur(sd.reserve) + " en réserve" : "revenu non atteint"}</span></div>
      ${lignes([
        ["Bénéfice de la société, sans rémunération du dirigeant", eur(sd.benefice)],
        [`IS au taux réduit de ${pct(reduit.taux)} sur ${eur(sd.partReduite)}`, eur2(sd.partReduite * reduit.taux)],
        [`IS au taux normal de ${pct(normal)} sur ${eur(sd.partNormale)}`, eur2(sd.partNormale * normal)],
        ["Impôt sur les sociétés", eur2(sd.impot)],
        ["Bénéfice après impôt, distribuable", eur2(sd.distribuable)],
        [`Dividende brut pour ${eur(net)} nets, au PFU de ${pct(sd.pfu)}`, eur2(sd.brutNecessaire)],
        ["Dividende effectivement distribuable", eur2(sd.brut)],
        ["PFU retenu sur ce dividende", eur2(sd.prelevement)],
        ["Net perçu", eur2(sd.net), "total"],
        [sd.suffisant ? "Bénéfice qui reste dans la société" : "Manque pour atteindre le revenu voulu",
          eur2(sd.suffisant ? sd.reserve : sd.brutNecessaire - sd.distribuable), "total"]
      ])}
    </div>`
    + alerte(`<b>Lecture.</b> Ce scénario correspond à une SASU ou une SAS dont le dirigeant ne se
      verse aucune rémunération : aucune cotisation sociale, mais aucun droit à la retraite ni
      couverture du régime général acquis. Il suppose remplies les conditions du taux réduit d'IS
      (chiffre d'affaires, capital entièrement libéré, détention par des personnes physiques) et
      ignore la dotation à la réserve légale. Pour un gérant majoritaire de SARL ou d'EURL, une
      partie des dividendes supporterait en plus des cotisations sociales.${caisse
        ? " Dans une société d'exercice libéral, une partie des dividendes des associés qui y exercent peut également être soumise aux cotisations sociales : à vérifier auprès de votre caisse."
        : ""}${$("#st-invest").checked
        ? " Si des investisseurs personnes morales (fonds, sociétés) détiennent une part importante du capital, la condition de détention du taux réduit peut ne plus être remplie : tout le bénéfice serait alors taxé au taux normal."
        : ""}${associes ? " À plusieurs, le dividende se partage entre associés selon leurs droits." : ""}`);
  }

  const constats = [];
  if (net > benefice && activite !== "nonlucratif") constats.push(alerte(`<b>Le compte n'y est pas.</b> Vous attendez ${eur(net)}
    nets par an, pour un bénéfice prévu de ${eur(benefice)} avant cotisations et impôts. Aucune
    forme juridique ne comble cet écart : c'est le chiffre d'affaires ou les charges qu'il faut
    revoir.`));
  if ($("#st-are").checked) constats.push(alerte(`<b>Allocation chômage.</b> Deux voies existent :
    conserver l'ARE chaque mois, réduite selon les revenus de l'activité, ou demander le versement
    d'une partie des droits restants en capital (ARCE). Elles sont chiffrées et comparées plus bas,
    sous « Ce que vous gardez ».`));
  if (activite === "reglementee") constats.push(alerte(`<b>Profession réglementée.</b> Votre ordre
    peut imposer ou interdire certaines formes (SEL, SCP…) et limiter l'accès à certains régimes.
    Renseignez-vous auprès de lui avant toute démarche : la comparaison ci-dessous ne tient pas
    compte de ces règles.`));
  if (activite === "immobilier") constats.push(alerte(`<b>Immobilier.</b> Le chiffre d'affaires
    correspond ici aux loyers. Seul, on détient en général le bien en direct, sans société : les
    loyers sont alors imposés dans la catégorie des revenus fonciers. La location meublée relève
    d'autres règles (bénéfices industriels et commerciaux) que cette comparaison ne traite pas.`));
  if (activite === "agricole") constats.push(alerte(`<b>Activité agricole.</b> La comparaison des
    formes générales est conçue pour les activités commerciales et libérales. Pour une
    installation agricole, la chambre d'agriculture est l'interlocuteur de référence.`));
  if (entreprise) constats.push(alerte(m.depasseTva
    ? `<b>TVA.</b> Votre chiffre d'affaires prévu dépasse le seuil de la franchise en base
      (${eur(m.seuilTva)} pour votre activité) : vous facturerez la TVA, quelle que soit la forme
      choisie, et récupérerez celle de vos achats.`
    : `<b>TVA.</b> ${TVA[$("#st-clients").value]}`));

  $("#st-out").innerHTML = `
    <div class="result">
      <div class="head"><span class="k">Formes à examiner en priorité</span><span class="v">${tete}</span></div>
      ${lignes(chiffres)}
    </div>
    ${prioritaires.length ? "" : `<p class="muted">Aucune forme ne se détache : les critères cochés ne
      départagent pas les formes compatibles avec votre projet. Lisez leurs points forts et faibles
      ci-dessous, ou précisez ce qui compte pour vous (réserve de bénéfices, protection sociale,
      investisseurs…).</p>`}
    ${constats.join("")}
    <div class="statuts">${liste.map(carteForme).join("")}</div>

    ${garde}
    ${entreprise ? `<h3>Ce qui se chiffre</h3>
    <div class="result">
      <div class="head"><span class="k">Régime micro</span><span class="v">${caisse ? (m.baseImposable === null ? "non chiffré" : eur(m.baseImposable) + " imposables")
        : m.cotisations === null ? "non chiffré" : eur(m.cotisations) + " de cotisations"}</span></div>
      ${lignes(micro)}
    </div>
    ${caisse ? alerte(`<b>Profession réglementée.</b> Le régime micro-social, qui calcule les
      cotisations sur le chiffre d'affaires et ouvre le versement libératoire, n'est accessible
      qu'aux professionnels relevant de certaines caisses de retraite. Vos cotisations dépendent de
      votre caisse : elles ne sont pas chiffrées ici.`) : activite === "bnc" && m.cotisations !== null
      ? alerte(`<b>Profession libérale.</b> Le taux appliqué est celui des professions libérales
      relevant de la sécurité sociale des indépendants ; si votre activité relève de la CIPAV,
      le taux est différent (voir le registre des paramètres).`) : ""}
    ${!caisse && m.cotisations === null ? alerte(`<b>Pourquoi « non chiffré ».</b> Les plafonds, abattements et
      taux du régime micro n'ont pas encore été vérifiés à la source officielle pour ${MILLESIME.annee}.
      Le site refuse de calculer avec un chiffre non vérifié : le détail apparaîtra ici dès que le
      registre public des paramètres les aura confirmés.`) : ""}
    ${societe}` : ""}
    ${sourceTag("is_taux_reduit", "is_taux_normal", "pfu_global", "ir_bareme",
      "micro_seuils_ca", "micro_abattements", "micro_taux_cotisations",
      "micro_versement_liberatoire", "tva_franchise_seuils", "pass_annuel", "tns_cotisations",
      "assimile_salarie_cotisations", "ir_parts", "ir_decote", "ir_abattement_frais_pro",
      "eurl_is_gerant", "acre", "are_cumul", "arce")}
    ${millesime()}

    ${alerte(`<b>Ce que ce simulateur ne fait pas.</b> Les cotisations d'un indépendant au réel et
      d'un dirigeant assimilé salarié ne sont chiffrées que si leurs barèmes figurent au registre
      vérifié du site, selon les hypothèses qui y sont décrites (effectif, taux d'accident du
      travail, statut cadre…). L'impôt supplémentaire est calculé avec le barème, le quotient
      familial et la décote, mais sans réductions ni crédits d'impôt, et en appliquant la déduction
      pour frais professionnels au seul salaire du projet. Pour le régime micro, il ne traite ni
      l'activité mixte (vente et services), qui obéit à des plafonds combinés, ni le plafond réduit
      au prorata la première année, ni l'abattement minimal, ni les activités exclues du régime
      (vérifiez la vôtre). Il applique les seuils généraux de franchise de TVA, et non les seuils
      particuliers de certaines professions (avocats, artistes-auteurs). Il ignore la cotisation
      foncière des entreprises, la réserve légale, le statut du conjoint, la SARL de famille, les
      aides à la création autres que l'ACRE et l'ARCE, les conditions d'éligibilité à l'ACRE, la
      fiscalité des dividendes au barème (seul le PFU est appliqué), les régimes sectoriels
      (agriculture, meublés de tourisme…) et les règles propres à chaque profession. Le classement résulte d'une grille de critères,
      détaillée forme par forme ci-dessus : il ordonne les questions à poser, il ne vaut pas
      recommandation.`)}
    ${alerte(`<b>Un choix réversible, à un coût.</b> On peut passer du régime micro au réel, apporter
      une entreprise individuelle à une société ou transformer une société. Ces changements ont un
      coût — formalités, fiscalité de l'apport — qu'il vaut mieux anticiper que subir.`)}

    <h3>Les autres formes</h3>
    <p class="muted">Elles existent, mais rien dans la situation décrite ne les désigne.</p>
    <ul class="autres">${nonRetenues(liste).map(([n, t]) => `<li><b>${n}</b> — ${t}</li>`).join("")}</ul>`;
};
