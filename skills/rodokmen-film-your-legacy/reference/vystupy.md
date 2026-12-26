# Výstupy: co všechno z filmu může vzniknout

Každý výstup je samostatný malý projekt se stejnými branami a kontrolou. Nic nevzniká „bokem“ (SPO-15).
Vždy až po scénách, ze kterých bere; jinak se dělá dvakrát.

| Výstup | Karta | Stav |
|---|---|---|
| film: vzorová scéna → krátký → celý | fáze v `SKILL.md` | celý film podle nich ještě nikdo nedokončil |
| upoutávka na výšku do 60 s | `upoutavka.md` | vyzkoušeno na jedné scéně, na telefonu ji nikdo neviděl |
| titulky jako soubor, titulky v obraze, verze pro nedoslýchavé | `titulky.md` | vyzkoušeno na jedné scéně, na televizi ne |
| knížka v PDF | `knizka.md` | vyzkoušeno na jedné scéně, vytištěná nebyla |
| slovenská a anglická verze | `jazyky.md` | obě složené z jedné scény bez hlasu, rodilý mluvčí je nečetl |
| upoutávka na šířku | níže | postup, **nikdo ji nevyrobil** |
| kratší sestřih pro oslavu | níže | postup, **nikdo ho nevyrobil** |

Přišlo-li přání uprostřed práce, začni v `zmena-smeru.md`: uložit verzi, říct dopad, vrátit se.
Záběry výstupu si jde prohlížet v živém náhledu `npm run dev:vystupy` (nevyzkoušeno).

Kulisu, která se povedla, jde nabídnout ostatním: `sdileni-kulis.md`.

## Společné pro všechny
1. **Zadání** do `docs/zadani.md`: pro koho, kdy, kde se to ukáže, co se nesmí prozradit. Rozdělanou práci zapiš do `STAV.md`.
2. **Zadání výstupu má vlastní soubor v `data/`.** Založí ho `--navrh`; kostru vždy přepiš, sama o sobě nic neříká.
3. **Text schvaluje uživatel dřív**, než se kreslí nebo tiskne.
4. **Soukromí** hlídá každý příkaz sám a při nálezu skončí. Bez `film.config.json` se kontrola přeskočí a skript to napíše.
5. **Kdo to dostane, je nové rozhodnutí.** Souhlas s filmem doma není souhlas s upoutávkou na síti ani s knížkou pro celou ves.

Porota je u karet, kde se posuzuje příběh nebo zaujetí. U titulků, překladu a knížky není: titulky čte člověk bez zvuku, překlad rodilý mluvčí
a knížku někdo, kdo film neviděl. Umělá porota by jen opakovala, co už posoudila na filmu.

## Film
| | |
|---|---|
| **Účel** | rodina pozná, odkud je, a chce se dívat až do konce |
| **Zadání** | `docs/zadani.md`: pro koho, kdy, o kom, co nesmí zaznít, nálada, strop |
| **Štáb** | celý, malá nebo plná sestava (`stab.md`) |
| **Brány** | námět, vzorová scéna, text, hrubý střih, zhlédnutí; tabulka fází v `SKILL.md` |
| **Laťka** | cizí člověk dokouká a převypráví příběh; rodina v něm pozná své lidi; nic v něm není vymyšlené |
| **Typické chyby** | výčet jmen místo příběhu (PRI-03); přeskočený hrubý střih; kreslení před schváleným textem; ruce a fyzika (POS-01, FYZ-01) |

## Upoutávka na šířku
| | |
|---|---|
| **Účel** | pustit před promítáním nebo poslat e-mailem; do telefonu patří ta na výšku |
| **Zadání** | komu, kdy se film promítá, co se nesmí prozradit; 30–45 s, 3–5 záběrů, nejvýš 60 slov |
| **Štáb** | scenárista → dramaturg → režisér → animátor → zvukař → kontrola; porota: teenager a rodina-laik |
| **Brány** | námět jednou větou, text, hotové video |
| **Laťka** | cizí člověk po zhlédnutí položí otázku, na kterou odpoví film |
| **Typické chyby** | stejné jako u `upoutavka.md`; navíc useknutá hudba (HUD-04) |

Postup: založ vedlejší složku stejným nástrojem jako film (`novy_film.mjs`, stejný rodokmen), aby se film nemohl rozbít.
Přenes do ní `soukromi.local.json`, komponenty vybraných scén, jejich zápis v `registr.ts` a kulisy.
V `data/script.json` napiš nové krátké scény. Dál jako film: `npm run export`, `check`, náhled, text dramaturgovi, hlas, `npm run film`.

## Kratší sestřih
| | |
|---|---|
| **Účel** | oslava nebo netrpělivé publikum, obvykle 3–5 minut |
| **Zadání** | kde se hraje, jak velký hluk, která jedna linie a jeden konec |
| **Štáb** | scenárista → historik → dramaturg → zvukař → kontrola; porota: rodina-laik a někdo cizí |
| **Brány** | osnova sestřihu, text, cena nového hlasu, hotové video |
| **Laťka** | kdo nezná dlouhý film, nepozná, že něco chybí |
| **Typické chyby** | vystříhané místo přepsané; zůstal odkaz na vypuštěnou scénu (PRA-10); nesplněné lákadlo (PRI-08) |

Pracuj v kopii projektu. **Jen vypouštíš celé scény a žádná věta se nemění:** začni ve fázi 7 podle křivky pozornosti.
**Mění se jakákoli věta**, i spojovací: začni ve fázi 5 a projdi bránou textu (historik, dramaturg, uživatel); potom nový hlas té scény.
Do hluku větší popisky a méně jmen, viz „oslava“ v `ocekavani.md`.

## Když přibude nový výstup
Napiš sem kartu dřív, než se začne vyrábět: účel, zadání, štáb, brány, laťka, typické chyby. Co nikdo nevyzkoušel, označ.
