/**
 * Namluví scénu službou ElevenLabs (jen převod textu na řeč s časy slov) a vloží ji do filmu.
 *
 *   npm run hlas:namluv -- 1                 jen řekne, kolik znaků by to bylo; nic neodešle
 *   npm run hlas:namluv -- 1 --ano           odešle text a vloží hlas
 *   npm run hlas:namluv -- 1 --ukazka --ano  krátký vzorek do out/hlas-ukazky/, film se nezmění
 *     k ukázce jde přidat --hlas <id> a --model <id>, aby šlo porovnat víc možností
 *
 * Před odesláním sám zkontroluje soukromí v odesílaném textu (soukromi.ts). Při nálezu, nebo když kontrola nedoběhne,
 * nic neodešle. Jen ukázkový film bez film.config.json nemá text s čím porovnat; to řekne.
 *
 * Klíč ELEVENLABS_API_KEY se bere z proměnné prostředí, nebo ze souboru .env, který si uživatel založí sám.
 * Nikam se nevypisuje a posílá se jen na api.elevenlabs.io. Hlas a nastavení: `voice` v data/script.json.
 * Placené volání se samo neopakuje. Odpověď se hned uloží do voice-raw/, aby se nic neplatilo dvakrát.
 *
 * Služba: POST /v1/text-to-speech/{voice_id}/with-timestamps
 * https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps (ověřeno v prosinci 2026)
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ROOT, konec, najdiScenu, scenar, volby } from "./spolecne.mjs";

const SLUZBA = "https://api.elevenlabs.io";
const MODEL = "eleven_multilingual_v2";
/** Znaků na jeden požadavek podle dokumentace; u neznámého modelu ten nejnižší. */
const NEJVIC = {
  eleven_multilingual_v2: 10000,
  eleven_v4: 10000,
  eleven_flash_v2_5: 40000,
};

const plain = (w) =>
  w
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Text tak, jak se má vyslovit: celá slova ze slovníku výslovnosti, interpunkce okolo zůstane. */
export const kVysloveni = (text, pronounce = {}) => {
  const vyslov = new Map(
    Object.entries(pronounce).map(([k, v]) => [plain(k), [k, v]]),
  );
  return text.replace(/\S+/g, (slovo) => {
    const p = plain(slovo);
    const nalez = p && vyslov.get(p);
    if (!nalez) return slovo;
    const [psano, vysloveno] = nalez;
    const [, pred, za] = /^([^\p{L}\p{N}]*).*?([^\p{L}\p{N}]*)$/u.exec(slovo);
    // tečka zkratky („sv.“) patří ke slovu, ne k větě
    return (
      pred + vysloveno + (psano.endsWith(".") ? za.replace(/^\./, "") : za)
    );
  });
};

/** První věty do 350 znaků, asi 20–30 vteřin. */
export const ukazkaTextu = (text) => {
  let out = "";
  for (const veta of text.trim().split(/(?<=[.!?…])\s+/)) {
    if (out && out.length + veta.length > 350) break;
    out += (out ? " " : "") + veta;
  }
  if (out.length <= 350) return out;
  return out.slice(0, 350).replace(/\s+\S*$/, "");
};

/** Hodnota jedné proměnné ze souboru .env; ostatní řádky se přeskočí. */
export const zEnv = (obsah, jmeno) => {
  for (const r of obsah.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_]\w*)\s*=\s*(.*?)\s*$/.exec(r);
    if (m?.[1] === jmeno) return m[2].replace(/^(["'])(.*)\1$/, "$2").trim();
  }
  return "";
};

/** Chyba služby lidsky. Tvar: { detail: { type, code, message } }, starší odpovědi mají `status`. */
export const chybaLidsky = (http, telo) => {
  const d = telo?.detail;
  const kod = String(d?.code ?? d?.status ?? "");
  const zprava =
    typeof d === "string"
      ? d
      : (d?.message ?? (Array.isArray(d) ? d[0]?.msg : "") ?? "");
  const je = (...k) => k.includes(kod);
  const text =
    je("quota_exceeded", "insufficient_credits") || http === 402
      ? "Došel limit: na účtu ElevenLabs (nebo na tomto klíči) nezbývá dost kreditů, případně to tarif nedovoluje. Podívejte se tam na stav předplatného a na limit klíče."
      : je("voice_not_found", "invalid_voice_id") || (http === 404 && !kod)
        ? "Tenhle hlas služba nezná. Zkontroluj voice.voiceId v data/script.json; hlas z knihovny musí mít uživatel přidaný ve svých hlasech."
        : je("missing_permissions", "insufficient_permissions")
          ? "Klíč nemá povolený převod textu na řeč. Uživatel ho povolí v nastavení klíče na webu ElevenLabs (Text to Speech)."
          : je(
                "voice_access_denied",
                "model_access_denied",
                "subscription_required",
                "feature_not_available",
              )
            ? "Na tenhle hlas nebo model váš tarif nestačí. Vyberte jiný, nebo se podívejte na tarif."
            : je("model_not_found", "unsupported_model")
              ? "Tenhle model služba nezná. Zkontroluj voice.modelId v data/script.json."
              : http === 401
                ? "Služba klíč nepřijala. Nejspíš je špatně opsaný nebo zrušený. Uživatel ať vytvoří nový a vloží ho do .env."
                : http === 403
                  ? "Služba přístup odmítla. Zkontrolujte omezení klíče a tarif na webu ElevenLabs."
                  : http === 429
                    ? "Služba má teď moc požadavků. Zkus to za pár minut."
                    : http >= 500
                      ? "Služba má poruchu. Zkus to později; jestli se něco odečetlo, je vidět v historii účtu."
                      : "Služba požadavek odmítla.";
  return `${text}\n(kód ${http}${kod ? ` ${kod}` : ""}${zprava ? `: ${String(zprava).slice(0, 200)}` : ""})`;
};

const nactiKlic = () => {
  const J = "ELEVENLABS_API_KEY";
  if (process.env[J]?.trim()) return process.env[J].trim();
  const f = path.join(ROOT, ".env");
  const klic = fs.existsSync(f) ? zEnv(fs.readFileSync(f, "utf8"), J) : "";
  if (klic) return klic;
  const txt = fs.existsSync(path.join(ROOT, ".env.txt"));
  return konec(
    `Chybí klíč k ElevenLabs. ${
      txt
        ? "Soubor se jmenuje .env.txt, přejmenuj ho na .env (Windows příponu rády přidají)."
        : `Uživatel si ho založí sám: ve složce filmu soubor .env a v něm řádek ${J}=klíč.`
    }\nKlíč nepatří do chatu. Návod je v reference/hlas.md. Nic jsem neodeslal.`,
  );
};

/** Pro testy smí volání jít na tenhle počítač, nikam jinam. */
const adresa = () => {
  const z = process.env.HLAS_ZKUSEBNI_SERVER;
  if (!z) return SLUZBA;
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(z))
    konec("HLAS_ZKUSEBNI_SERVER smí být jen http://127.0.0.1:<port>.");
  return z;
};

/** Bez zelené kontroly soukromí text neodejde. Kontroluje se psaná i vyslovená podoba. */
const zkontrolujSoukromi = (texty) => {
  if (!fs.existsSync(path.join(ROOT, "film.config.json"))) {
    console.log(
      "! Kontrola soukromí NEPROBĚHLA: film nemá film.config.json, je to ukázka bez rodokmenu a není s čím text porovnat. Skutečná jména do něj nepatří.",
    );
    return;
  }
  const k = spawnSync(
    process.execPath,
    [
      path.join(ROOT, "node_modules/tsx/dist/cli.mjs"),
      path.join(ROOT, "scripts/soukromi.ts"),
      "--jen-text",
    ],
    {
      cwd: ROOT,
      input: JSON.stringify([...new Set(texty)]),
      stdio: ["pipe", "inherit", "inherit"],
    },
  );
  if (k.status === 0) return;
  console.error(
    k.status === 2
      ? "\nNic jsem neodeslal a nic se nezaplatilo: text by odešel cizí službě a výš je věta, která do ní nesmí."
      : "\nNic jsem neodeslal a nic se nezaplatilo: kontrola soukromí nedoběhla, takže nevím, jestli text smí ven. Příčina je výš; chybí-li knihovny, pomůže npm ci.",
  );
  process.exit(k.status === 2 ? 2 : 1);
};

/** První volné jméno: placená nahrávka se nikdy nepřepíše. */
const volne = (slozka, jmeno) => {
  fs.mkdirSync(slozka, { recursive: true });
  for (let n = 1; ; n++) {
    const f = path.join(slozka, `${jmeno}-${n}`);
    if (!fs.existsSync(`${f}.mp3`) && !fs.existsSync(`${f}.json`)) return f;
  }
};

const hlavni = async () => {
  const v = volby({ ukazka: "ano", ano: "ano", hlas: "text", model: "text" });
  const [co, ...dalsi] = v.pole;
  if (!co || dalsi.length)
    konec("Použití: npm run hlas:namluv -- <číslo scény> [--ukazka] [--ano]");
  const ukazka = v.ma("ukazka");
  if (!ukazka && (v.ma("hlas") || v.ma("model")))
    konec(
      "--hlas a --model jsou jen k ukázce. Pro film zapiš vybraný hlas do data/script.json (voice.voiceId, voice.modelId), aby byl všude stejný.",
    );
  const script = scenar();
  const scena = najdiScenu(script, co);
  const cfg = script.voice;
  const hlas = v.text("hlas", cfg.voiceId);
  const model = v.text("model", cfg.modelId || MODEL);
  if (!scena.narrationText?.trim()) konec(`Scéna ${scena.id} nemá co číst.`);
  if (!hlas || hlas === "vlastni")
    konec(
      "Není vybraný hlas. Jeho ID (na webu ElevenLabs u hlasu) zapiš do data/script.json jako voice.voiceId, u ukázky stačí --hlas <id>.",
    );
  if (!/^[A-Za-z0-9_-]+$/.test(hlas))
    konec("ID hlasu má mít jen písmena a číslice. Není to jméno hlasu?");
  const psany = ukazka
    ? ukazkaTextu(scena.narrationText)
    : scena.narrationText.trim();
  const text = kVysloveni(psany, cfg.pronounce);
  const znaku = [...text].length;
  const mez = NEJVIC[model] ?? 5000;
  if (znaku > mez)
    konec(`Text má ${znaku} znaků, najednou jde nejvýš ${mez}. Rozděl scénu.`);
  console.log(
    `${scena.id}${ukazka ? ", ukázka" : ""}: ${znaku} znaků, model ${model}. Účtuje se podle znaků, i když se ukázka nepovede.`,
  );
  zkontrolujSoukromi([psany, text]);
  if (!v.ma("ano")) {
    console.log(
      `Text by odešel do služby ElevenLabs: „${text.slice(0, 80)}${text.length > 80 ? "…" : ""}“\nAž bude text schválený a uživatel s počtem znaků souhlasí, přidej --ano. Nic jsem neodeslal.`,
    );
    process.exitCode = 2;
    return;
  }
  const klic = nactiKlic();
  const skryj = (s) => String(s).split(klic).join("***");
  if (!/^[\x21-\x7e]+$/.test(klic))
    konec(
      "Klíč v .env obsahuje mezeru nebo divný znak. Vlož ho znovu. Nic jsem neodeslal.",
    );

  let odpoved;
  let telo;
  try {
    odpoved = await fetch(
      `${adresa()}/v1/text-to-speech/${hlas}/with-timestamps?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: { "xi-api-key": klic, "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          model_id: model,
          // podle dokumentace ho multilingual_v2 neumí
          ...(cfg.languageCode && model !== MODEL
            ? { language_code: cfg.languageCode }
            : {}),
          ...(cfg.settings ? { voice_settings: cfg.settings } : {}),
        }),
        // klíč nesmí odejít na jinou adresu
        redirect: "error",
        signal: AbortSignal.timeout(300000),
      },
    );
    telo = await odpoved.text();
  } catch (e) {
    konec(
      e.name === "TimeoutError"
        ? "Služba neodpověděla do pěti minut. Než to zkusíš znovu, ať se uživatel podívá do historie na webu ElevenLabs, jestli se nahrávka nezaplatila."
        : `Ke službě ElevenLabs se nedá připojit. Zkontroluj internet. (${skryj(e.cause?.code ?? e.message)})`,
    );
  }
  let j = null;
  try {
    j = JSON.parse(telo);
  } catch {
    // vyřeší se níž
  }
  if (!odpoved.ok) konec(skryj(chybaLidsky(odpoved.status, j)));

  const f = ukazka
    ? volne(path.join(ROOT, "out/hlas-ukazky"), scena.id)
    : volne(path.join(ROOT, "voice-raw"), scena.id);
  if (!j?.audio_base64) {
    fs.writeFileSync(`${f}.json`, skryj(telo));
    konec(
      `Služba neposlala zvuk. Odpověď je uložená v ${path.relative(ROOT, f)}.json, neopakuj volání naslepo.`,
    );
  }
  // nejdřív uložit, je to zaplacené
  fs.writeFileSync(`${f}.mp3`, Buffer.from(j.audio_base64, "base64"));
  fs.writeFileSync(
    `${f}.json`,
    JSON.stringify(
      {
        text,
        hlas,
        model,
        settings: cfg.settings ?? null,
        alignment: j.alignment ?? null,
      },
      null,
      1,
    ) + "\n",
  );
  const jmeno = path.relative(ROOT, f).replaceAll("\\", "/");
  console.log(`Uloženo: ${jmeno}.mp3`);
  if (ukazka) {
    console.log("Film se nezměnil. Pusť ukázku uživateli, vybírá on.");
    return;
  }
  const VLOZ = fileURLToPath(new URL("./hlas-vloz.mjs", import.meta.url));
  const r = spawnSync(
    process.execPath,
    [VLOZ, scena.id, `${f}.mp3`, `${f}.json`],
    { stdio: "inherit" },
  );
  if (r.status) {
    console.error(
      `Nahrávka je zaplacená a uložená, jen se nevložila. Až bude příčina pryč, nenamlouvej znovu, stačí:\n  npm run hlas:vloz -- ${scena.id} ${jmeno}.mp3 ${jmeno}.json`,
    );
    process.exitCode = 1;
  }
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) await hlavni();
