/** Uloží kus zvuku (od–do ve vteřinách) jako WAV, 16 bitů. Kraje na 5 ms zjemní, aby nelupaly. */
import fs from "node:fs";

export const zapisWav = (soubor, wav, od, do_) => {
  const { vzorky, kanaly: ch, hz, snimku } = wav;
  const a = Math.max(0, Math.round(od * hz));
  const b = Math.min(snimku, Math.round(do_ * hz));
  const cast = vzorky.slice(a * ch, b * ch);
  const n = b - a;
  const kraj = Math.min(Math.round(hz * 0.005), n >> 1);
  for (let i = 0; i < kraj; i++)
    for (let c = 0; c < ch; c++) {
      cast[i * ch + c] *= i / kraj;
      cast[(n - 1 - i) * ch + c] *= i / kraj;
    }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + cast.byteLength, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(ch, 22);
  h.writeUInt32LE(hz, 24);
  h.writeUInt32LE(hz * ch * 2, 28);
  h.writeUInt16LE(ch * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(cast.byteLength, 40);
  fs.writeFileSync(
    soubor,
    Buffer.concat([
      h,
      Buffer.from(cast.buffer, cast.byteOffset, cast.byteLength),
    ]),
  );
};
