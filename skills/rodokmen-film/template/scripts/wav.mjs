/** Čtení a zápis WAV (16 bitů) bez knihoven. */
import fs from "node:fs";

export const nactiWav = (soubor) => {
  const buf = fs.readFileSync(soubor);
  if (buf.toString("ascii", 0, 4) !== "RIFF")
    throw new Error(`${soubor} není WAV`);
  let kanaly = 2;
  let hz = 48000;
  let bity = 16;
  for (let p = 12; p + 8 <= buf.length; ) {
    const id = buf.toString("ascii", p, p + 4);
    // ffmpeg do proudu nezná délku a píše 0xFFFFFFFF
    const n = Math.min(buf.readUInt32LE(p + 4), buf.length - p - 8);
    if (id === "fmt ") {
      kanaly = buf.readUInt16LE(p + 10);
      hz = buf.readUInt32LE(p + 12);
      bity = buf.readUInt16LE(p + 22);
    }
    if (id === "data") {
      if (bity !== 16) throw new Error(`${soubor}: čekám 16 bitů, je ${bity}`);
      const od = p + 8;
      const delka = n - (n % (2 * kanaly));
      const vzorky = new Int16Array(delka / 2);
      Buffer.from(vzorky.buffer).set(buf.subarray(od, od + delka));
      return { buf, od, vzorky, kanaly, hz, snimku: vzorky.length / kanaly };
    }
    p += 8 + n + (n & 1);
  }
  throw new Error(`${soubor}: chybí zvuková data`);
};

/** Uloží změněné vzorky do kopie původního souboru. */
export const ulozWav = (wav, soubor) => {
  const out = Buffer.from(wav.buf);
  Buffer.from(wav.vzorky.buffer).copy(out, wav.od);
  fs.writeFileSync(soubor, out);
};
