/**
 * Volby příkazu. Každý skript řekne, které zná; překlep („--ukaska 5“, „--sacle 0.5“) tak skončí vysvětlením,
 * ne půlhodinovým renderem s výchozím nastavením. Bez knihoven, aby šel zkoušet v testech.
 *
 * Druhy: "ano" = jen přepínač, "text" = musí mít hodnotu, "text?" = smí ji mít, [min, max] = číslo v mezích.
 */

/**
 * @param {Record<string, "ano" | "text" | "text?" | [number, number]>} zname
 * @param {string[]} argv
 * @returns {{ chyba?: string, pole: string[], map: Map<string, string | number | true> }}
 */
export const rozeberVolby = (zname, argv) => {
  const pole = [];
  const map = new Map();
  const vypis = Object.keys(zname).length
    ? `Umím: ${Object.keys(zname)
        .map((x) => `--${x}`)
        .join(", ")}.`
    : "Tenhle příkaz žádné volby nemá.";
  const chyba = (text) => ({ chyba: text, pole, map });
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) {
      pole.push(argv[i]);
      continue;
    }
    const [jmeno, ...za] = argv[i].slice(2).split("=");
    const druh = Object.hasOwn(zname, jmeno) ? zname[jmeno] : undefined;
    if (!druh) return chyba(`Volbu --${jmeno} neznám. ${vypis}`);
    let hodnota = za.length ? za.join("=") : undefined;
    if (druh === "ano") {
      if (hodnota !== undefined)
        return chyba(`Volba --${jmeno} žádnou hodnotu nemá.`);
      map.set(jmeno, true);
      continue;
    }
    if (
      hodnota === undefined &&
      argv[i + 1] !== undefined &&
      !argv[i + 1].startsWith("--")
    )
      hodnota = argv[++i];
    if (druh === "text?") {
      map.set(jmeno, hodnota || true);
      continue;
    }
    if (druh === "text") {
      if (!hodnota) return chyba(`Za --${jmeno} chybí hodnota.`);
      map.set(jmeno, hodnota);
      continue;
    }
    const [min, max] = druh;
    const cislo = hodnota ? Number(hodnota.replace(",", ".")) : NaN;
    if (!Number.isFinite(cislo) || cislo < min || cislo > max)
      return chyba(
        `Volba --${jmeno} potřebuje číslo od ${String(min).replace(".", ",")} do ${max}${hodnota ? `, ne „${hodnota}“` : ""}.`,
      );
    map.set(jmeno, cislo);
  }
  return { pole, map };
};
