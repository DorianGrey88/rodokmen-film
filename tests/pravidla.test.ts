/** Pravidla v co-hlidat.md se musí dostat k rolím: jinak chybu nikdo nehlídá, i když je zapsaná. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { SKILL } from "./pomocne";

const text = fs
  .readFileSync(path.join(SKILL, "reference/co-hlidat.md"), "utf8")
  .replace(/\r\n/g, "\n");
const ID = /\b[A-Z]{3}-\d{2}\b/g;
const pravidla = new Map(
  text
    .split(/^### /m)
    .slice(1)
    .map((b): [string, string[]] => [
      b.slice(0, 6),
      (b.match(/\*\*Hlídá:\*\* (.+)/)?.[1] ?? "").split(", ").filter(Boolean),
    ]),
);
const tabulka = new Map(
  [...text.matchAll(/^\| ([^|]+) \| ([A-Z]{3}-\d{2}[^|]*) \|$/gm)].map((m) => [
    m[1],
    new Set(m[2].match(ID)),
  ]),
);
const AGENTI: Record<string, string> = {
  Historik: "historik",
  Scenárista: "scenarista",
  Dramaturg: "dramaturg",
  "Režisér a výtvarník": "reziser-vytvarnik",
  Animátor: "animator",
  Zvukař: "zvukar",
  "Kontrola filmu": "kontrola-filmu",
  Porota: "porota",
};

test("počet pravidel v úvodu sedí", () => {
  assert.equal(Number(text.match(/^(\d+) pravidel/m)?.[1]), pravidla.size);
});

test("tabulka rolí odpovídá řádkům Hlídá", () => {
  const rozdily: string[] = [];
  for (const [role, ids] of tabulka)
    for (const [id, kdo] of pravidla)
      if (ids.has(id) !== kdo.includes(role)) rozdily.push(`${role} ${id}`);
  for (const [id, kdo] of pravidla)
    if (!kdo.length || kdo.some((r) => !tabulka.has(r)))
      rozdily.push(`${id}: neznámá role ${kdo}`);
  assert.deepEqual(rozdily, []);
});

test("každý agent má svá pravidla v zadání a neodkazuje na neexistující", () => {
  const potize: string[] = [];
  for (const [role, soubor] of Object.entries(AGENTI)) {
    const t = fs.readFileSync(
      path.join(SKILL, `template/.claude/agents/${soubor}.md`),
      "utf8",
    );
    const ma = new Set(t.match(ID));
    for (const id of tabulka.get(role)!)
      if (!ma.has(id)) potize.push(`${soubor}: chybí ${id}`);
    for (const id of ma)
      if (!pravidla.has(id)) potize.push(`${soubor}: ${id} neexistuje`);
  }
  assert.deepEqual(potize, []);
});

test("každé pravidlo má tvůrce a jiného, kdo kontroluje; výjimky jsou vypsané", () => {
  const KONTROLA = ["Dramaturg", "Kontrola filmu", "Porota"];
  const vyjimky = new Set(
    /^Výjimky, u kterých[^:]*: (.+)$/m.exec(text)![1].match(ID),
  );
  const potize: string[] = [];
  for (const [id, kdo] of pravidla) {
    const kontroluje = kdo.some((r) => KONTROLA.includes(r));
    if (kdo.every((r) => KONTROLA.includes(r)))
      potize.push(`${id}: nikdo podle něj netvoří`);
    if (!kontroluje && !vyjimky.has(id))
      potize.push(`${id}: nikdo ho nekontroluje`);
    if (kontroluje && vyjimky.has(id)) potize.push(`${id}: výjimka navíc`);
  }
  assert.deepEqual(potize, []);
});

test("kdo navrhuje větu, musí ji opřít o podklady", () => {
  for (const a of ["dramaturg", "historik", "kontrola-filmu", "porota"]) {
    const t = fs.readFileSync(
      path.join(SKILL, `template/.claude/agents/${a}.md`),
      "utf8",
    );
    if (a === "porota") {
      assert.match(t, /tvrzení[^\n]*klíč|klíč[^\n]*tvrzení/, a);
      assert.match(t, /ani když to stálo v původní|není opora/, a);
      continue;
    }
    // u prvních zkoušek štábu proklouzly drobnosti jako „na lavičce“: opora se píše na každý údaj zvlášť
    assert.match(t, /na každý údaj[^\n]*kdo, kde, kdy, čím, proč/, a);
    assert.match(t, /drobnost z původní věty/, a);
    assert.match(t, /stojí „vypráví se“ přímo/, a);
  }
});

test("stav filmu má místo pro termín", () => {
  const t = fs.readFileSync(path.join(SKILL, "template/STAV.md"), "utf8");
  assert.match(t, /^- \*\*Termín:\*\*.*stihne se/m);
});
