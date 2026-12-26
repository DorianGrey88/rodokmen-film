# Náklady: co film stojí a jak to držet

Žádnou cenu neslibuj dřív, než je změřená vzorová scéna (SPO-12). Čísla níže mají u sebe, odkud jsou.

## Co se platí
| Položka | Kolik | Jistota |
|---|---|---|
| Claude | největší náklad; podle tarifu předplatného, nebo podle spotřeby přes API | podle skillu zatím nezměřeno |
| Remotion | zdarma pro jednotlivce, neziskovky a firmy do 3 lidí; větší platí | podmínky k prosinci 2026, <https://www.remotion.dev/license> |
| Hlas | vlastní nahrávka zdarma, stojí jen čas; film s titulky zdarma; ElevenLabs od 6 USD měsíčně bez daně | ceník k prosinci 2026, před nákupem ověř |
| Hudba a zvuky | zdarma při volných licencích | – |
| Počítač | volné místo aspoň 15 GB, čas renderu, elektřina | – |

**Jediná zkušenost:** skill vznikl při práci na skutečném rodinném filmu, bez hotového postupu a s mnoha předělávkami.
Takový delší film vyjde při cenách API řádově na desítky tisíc korun. Naprostou většinu spotřeby tvořilo opakované čtení dlouhých konverzací, proto po každé scéně začni novou.
Skill má předělávky omezit, ale **o kolik, nikdo nezměřil**. Řád uživateli řekni i s tímhle vysvětlením.

## Jak měřit
1. **Ty spotřebu nevidíš, uživatel ano.** Před vzorovou scénou ho popros: „Napište prosím do Claude Code `/usage` a opište mi, kolik procent týdenního limitu
   je pryč.“ Platí-li přes API, chtěj částku. Zapiš do `STAV.md`, tabulka „Útrata“, a řekni mu, že to tam najde. Nic neodhaduj.
2. O stejné číslo popros po každé scéně. Po vzorové zapiš rozdíl a k němu: kolik vteřin, kolik kol oprav, jestli vznikla nová kulisa.
3. Odhad zbytku dej jako **rozpětí**:
   - scéna v hotové kulise = základ,
   - scéna s novou kulisou = základ a k tomu navíc změřená kulisa; když změřená není, řekni „nevím“,
   - text, kontrola a porota se platí i bez kreslení,
   - k součtu přidej aspoň pětinu na opravy.
4. Ukaž rozpětí, co v něm je nejisté, a nabídni i konec: vzorová scéna je hotová věc.
5. Po každé další scéně odhad oprav.

## Strop
- Nabídni jen takový, který jde hlídat: **„nejdřív jen vzorová scéna, pak se rozhodnete“** (doporučeno), „nejvýš polovina týdenního limitu za týden“, nebo u API částka.
- Koruny u předplatného hlídat nejdou, tarif je pořád stejný. Nedostaneš-li po scéně číslo, řekni „strop teď nehlídám“ a zeptej se znovu před další scénou.
- Zastav se před každou placenou službou, v polovině stropu, když není hotová polovina scén, a vždy před překročením.
- Řekni tři věci: kolik je pryč, co za to je, co zbývá. Pak nabídni: pokračovat / zmenšit rozsah / skončit na hotovém.
- Limit předplatného, který se vyčerpá uprostřed scény, není havárie: zapiš stav a pokračuj, až se obnoví.

## Kde peníze mizí a co s tím
| Únik | Prevence |
|---|---|
| kreslí se dřív, než je schválený styl a text | brány; nejdřív obrázek, potom pohyb |
| celek se poprvé vidí až dokreslený | hrubý střih z obrázků |
| jedna konverzace na celý film | po scéně zapsat stav a začít novou |
| čtení velkých souborů | hledat podle klíče; katalog v `nova-kulisa.md`, ne kód kulis |
| desítky jednotlivých snímků | jeden arch `npm run nahled`; zblízka jen podezřelá místa |
| nová kulisa kvůli jedné větě | krátký film nejvýš jedna nová kulisa |
| stejná oprava potřetí | návrh je špatný, vrať ho režisérovi a zjednoduš záběr |
| připomínky po jedné | sbírat, roztřídit na text / obraz / zvuk, opravit v jedné dávce |
| ladění po druhém kole poroty | skončit podle `porota.md` |
| plná sestava na malou věc | malá sestava (`stab.md`) |
| předělávka se nepovedla a není kam se vrátit | před každou změnou `npm run uloz` |

## Hlas
- Platí se podle počtu znaků, i za předělávku. Text proto nejdřív schválit, potom namluvit.
- Před voláním řekni: počet znaků (vypíše ho `npm run hlas:namluv -- <scéna>`, nic přitom neodešle), kolik kreditů to ubere, co zbude. Hrubě: minuta vyprávění je 750–1000 znaků (odhad).
- Pauza ani jiná hudba nový hlas nepotřebují. Přemlouvá se jen scéna, které se změnil text.
- Předplatné hlasu ať uživatel zruší, až je film hotový. Připomeň mu to; zrušit ho musí sám.

## Počítač
- Knihovny zaberou asi 400 MB, k tomu asi 300 MB prohlížeč, který si Remotion stáhne při prvním náhledu. Render celého filmu potřebuje aspoň 5 GB volných, skript to hlídá.
- Dlouhý render ohlas předem. `--jobs 1` počítač méně zatíží, `--scale 0.5` stačí na zhlédnutí.
- Do kontroly nejde celý film v plné kvalitě. Plný render je jen jeden, na konci.
