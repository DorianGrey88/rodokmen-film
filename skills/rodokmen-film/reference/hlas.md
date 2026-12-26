# Hlas: kdo bude vyprávět

Hlas jde vložit dvěma cestami a film se obejde i bez něj. Vybírá uživatel, volbu jde změnit po vzorové scéně.

| | Vlastní nahrávka | ElevenLabs | Bez hlasu |
|---|---|---|---|
| Cena | zdarma | od 6 USD měsíčně bez daně, platí se i předělávky | zdarma |
| Pro koho | rodinný film, nejosobnější | kdo nechce mluvit celé | kdo hlas nechce nebo ho odkládá |
| Kam jde text | nikam | do služby v zahraničí, včetně jmen | nikam |
| Časy slov | odhad: začátky vět dobře, slova uvnitř přibližně | přímo od služby | odhad ze scénáře |
| Příkaz | `npm run hlas:nahravka` | `npm run hlas:namluv` | žádný |

Doporučení: rodině nejvíc sedí **hlas někoho z ní**. Zeptej se:
> Kdo bude film vyprávět? Můžete ho namluvit na telefon, to nic nestojí a je to nejosobnější; s živým hlasem jsme to ale ještě nezkoušeli, začneme jednou scénou. Nebo ho přečte placený hlas, tam ale odejde text i se jmény
> do zahraniční služby. A jde to i bez hlasu, s titulky.

## Vlastní nahrávka (zdarma, nic se nestahuje)
Uživateli řekni:
> Vezměte telefon a zapněte diktafon. Malá místnost s kobercem, zavřená okna, telefon asi 20 cm od úst. Přečtěte text přesně, jak je napsaný.
> **Po každé větě se nadechněte, ať je tam aspoň půl vteřiny ticho.** Když se přeřeknete, vteřinu mlčte a přečtěte celou větu znovu, nic nestříhejte.
> Začneme jednou scénou, ať slyšíte, jak to zní.

Všechno nahrávat ve stejné místnosti, nejlíp v jeden den. Originál zůstane uživateli; složka `nahravky/` nejde do gitu a `npm run uloz` ji nezálohuje.
```
npm run hlas:nahravka -- 1 "nahravky/scena 1.m4a"
npm run hlas:nahravka -- vse nahravky/cely-film.m4a
```
`vse` je celý film v jednom souboru; mezi scénami nechat aspoň 2 s ticha. Ve scénáři předtím nastav `voice.provider` i `voice.voiceId` na `"vlastni"`.

**Když nahrávka nesedí**, nástroj nic nezapíše a řekne kde:
- *je tam něco navíc:* pusť to místo uživateli; bylo-li to přeřeknutí, zopakuj příkaz s `--vynech 12.3-15.8`, časy nástroj vypíše;
- *po větě není pauza:* věta chybí, nebo se četla bez nadechnutí. Když je to po poslechu v pořádku, přidej `--presto`;
- *délka nesedí s textem:* jiná scéna, vynechaný nebo přidaný kus.

**Nástroj neslyší slova.** Jiné slovo, krátké přeřeknutí nebo zakašlání nepozná. Nahrávku proto vždycky někdo poslechne se scénářem v ruce.
Změněnou větu zapiš i do scénáře a dej znovu schválit.

### Jak přesné jsou časy
Měřeno na dvou krátkých nahrávkách (31 slov, 5 vět) proti časům od služby, která je vyrobila:

| | obvykle (medián) | nejhůř |
|---|---|---|
| začátek věty | 0,01 s | 0,10 s |
| začátek slova | 0,04–0,06 s | 0,19 a 0,25 s |

**Byl to umělý hlas bez šumu a odhad se podle těchhle nahrávek ladil. Na skutečném člověku ho zatím nikdo nezměřil, čekej horší čísla.**
- **Stačí na:** titulky, pauzy mezi větami, změnu záběru, příchod postavy na začátek věty.
- **Nestačí na:** ránu kladiva nebo střih přesně na slovo uvnitř věty. Takovou kotvu dej na začátek věty, nebo čas oprav ručně:
  poslechem najdi slovo, přepiš `start` a `end` ve `voice-raw/<scéna>.casy.json`, připiš k němu `"opraveno": true` a vlož znovu přes `npm run hlas:vloz`. Celý příkaz nástroj vypíše,
  i se seznamem kotev, kterých se to týká; `npm run check` na ně upozorňuje, dokud je nepřesuneš nebo neopravíš. Nové `hlas:nahravka` u téže scény ruční opravy přepíše.

## ElevenLabs (placená služba)
Používá se jen převod textu na řeč. Údaje jsou z prosince 2026, před nákupem ověř na <https://elevenlabs.io/pricing>:
Starter 6 USD za 30 tisíc kreditů a rychlý klon, Creator 22 USD a profesionální klon. U běžných modelů je znak jeden kredit,
minuta vyprávění je asi 750–1000 znaků. Jestli klíč funguje i v tarifu zdarma, píše služba na různých místech různě; nespoléhej na to.

**Klíč si uživatel založí sám.** Řekni mu:
> 1. Na webu elevenlabs.io se přihlaste, otevřete API Keys a vytvořte nový klíč. Povolte mu jen Text to Speech a nastavte limit kreditů.
> 2. Ve složce filmu založte v Poznámkovém bloku soubor `.env`: při ukládání vyberte „Všechny soubory“, jinak z něj bude `.env.txt`.
> 3. Vložte do něj jediný řádek `ELEVENLABS_API_KEY=` a hned za rovnítko klíč. Uložte.
> **Klíč mi do chatu neposílejte**, je to jako heslo k účtu. Stačí napsat „hotovo“.

Ty soubor `.env` neotvírej, nevypisuj ani nekontroluj; klíč si z něj vezme jen nástroj. Objeví-li se klíč v chatu, ať ho uživatel na webu zruší a udělá nový.
```
npm run hlas:namluv -- 1                      počet znaků a kontrola soukromí, nic neodešle
npm run hlas:namluv -- 1 --ukazka --hlas <id> --ano
npm run hlas:namluv -- 1 --ano
```
1. ID hlasu je na webu služby u hlasu. Vybraný zapiš do scénáře: `voice.provider` `"elevenlabs"`, `voice.voiceId`, případně `voice.modelId` a `voice.settings`.
2. `--ano` přidej, až když uživatel zná počet znaků a výslovně souhlasí (HLA-08). Souhlas platí pro to, na co ses ptal.
3. Ukázka má do 350 znaků, leží v `out/hlas-ukazky/` a film nemění. Jiný model vyzkoušíš přes `--model`. I ukázka se platí.
4. Soukromí v odesílaném textu kontroluje nástroj sám, i u ukázky. Při nálezu, nebo když kontrola nedoběhne, nic neodešle a řekne proč. Obejít to nejde a nemá: větu uprav, nebo zapiš souhlas (`soukromi.md`).
   Jen ukázkový film bez `film.config.json` nemá text s čím porovnat; nástroj řekne, že kontrola neproběhla.
5. Zaplacená nahrávka se hned uloží do `voice-raw/` a nikdy se nepřepíše. Když se nevloží, nenamlouvej znovu, použij příkaz, který nástroj vypíše.

**Klonovat jen vlastní hlas, nebo hlas člověka, který s tím sám souhlasí.** Klon si uživatel vyrobí na webu služby. Když nezní dobře, postupuj na krátkém
vzorku takhle (HLA-02, HLA-03): výchozí hodnoty → dva až tři modely na stejném textu → porovnat s webem služby → teprve potom nový, čistší zdroj.
Ptej se zvlášť „Poznáte se?“ a „Plyne to?“. Tempo nastav při namlouvání, hotový hlas nezpomaluj ani nesnižuj.

## Bez hlasu
Není to slepá ulička, film s titulky je hotová věc. Délku scény určuje `durationInSeconds` (asi 130 slov za minutu a tichá místa), `voice.captions` je `"auto"`.
Do `STAV.md` zapiš „hlas odložen“ a kdo má jednou číst; fáze 6 se přeskočí. Když se hlas přidá později, délky scén a kotvy se srovnají podle něj, počítej s opravami obrazu.

## Čemu se vyhnout
- Hlas zemřelého nenapodobuj, ani když o to rodina požádá. Skutečná nahrávka se souhlasem blízkých do filmu smí: `pametnik.md`, oddíl „Skutečný hlas ve scéně“.
- Systémové hlasy Macu a neoficiální přístup k hlasům z prohlížeče mají pro zveřejnění nejasné podmínky.

## Postup u obou cest
1. **Text schválený** dramaturgem i uživatelem (HLA-07). Ať ho uživatel přečte nahlas: kde se zadrhne on, zadrhne se i posluchač.
2. **Výslovnost.** Vypiš jména, vsi, cizí slova a letopočty a zeptej se, jak se říkají. Výjimky patří do `voice.pronounce` („psáno“: „vysloveno“) (HLA-06).
3. **Vzorek** 20–30 s, u placeného hlasu 2–4 varianty označené čísly. Vybírá uživatel na sluchátkách i na televizi (HLA-01). Claude neslyší.
   Vzorek ať je souvislý kus vyprávění, ne háček z úsečných vět. Když hlas „neplyne“, zkontroluj nejdřív text (TXT-11) a tempo: zpomalený hlas se trhá. Teprve potom měň hlas.
   Jaký hlas hledat, řekne uživatel vlastními slovy („pohádkový“, „jako dědeček“). Z knihovny vyber 6–8 hlasů popsaných jako vypravěč, všem dej stejný text
   a porovnej pauzy uprostřed vět a rozsah výšky hlasu: živá melodie s krátkými pauzami působí jako vyprávění, plochá jako čtení. Měření jen zúží výběr, rozhoduje ucho.
4. **Placená služba:** `npm run hlas:namluv -- <scéna>` vypíše počet znaků a zkontroluje soukromí textu. Potom cena, výslovné ano a teprve pak `--ano`.
   Dáváš-li text službě jinak než tímhle nástrojem, spusť předtím sám `npm run soukromi -- --pred hlas`; kód jiný než 0 = nic neodesílat.
5. **Vložit.** Hlasitost a ticho mezi slovy změří nástroj sám (HLA-05). Zkontroluj i poslední půlvteřinu: služba, která zná i další text, tam občas nechá začátek
   cizí věty a ten lupne zrovna do ticha. Šum neumí odstranit, pomůže jen lepší nahrávka (HLA-04).
6. `npm run check` a `npm run casy -- <číslo>`: sedí kotvy? Potom poslech uživatele.

## Nahrávka, ke které už časy slov máš
```
npm run hlas:vloz -- 1 nahravky/scena-1.mp3 nahravky/scena-1.json
```
Druhý soubor: `{ "words": [{ "word", "start", "end" }] }`, přepis z programu Whisper, nebo odpověď ElevenLabs (`alignment`).
- Musí slovo od slova sedět se scénářem, jinak se nic nezapíše a nástroj řekne, kde se rozešel. **Přepis se nikdy nestane textem filmu.**
- Hlasitost srovná na cíl z `data/limity.json`. Originál nemění; nedávej ho do `public/voice`.
- **O tom, jestli film hlas má, rozhoduje jen `voice.provider`.**

## Pauzy a oprava věty
- Pauza navíc je `breaths` ve scénáři: `{ "after": "podkovu", "seconds": 1.6, "why": "co se v tichu děje" }`. Hlas se kvůli ní nepřemlouvá.
- Změna věty = nový hlas jen té scény, stejným hlasem a nastavením, potom znovu kontrola kotev a navazujících švů.
- Změna hlasu = nové časy slov v celém filmu. Proto se vybírá na začátku.

## Co je nevyzkoušené
- **Vlastní nahrávka:** živý člověk, hlučná místnost a skutečný soubor z telefonu. Zkoušel se umělý hlas, přidaný šum a formáty mp3, wav a m4a.
- **ElevenLabs:** nástroj prošel jen proti falešnému serveru podle oficiální dokumentace, skutečnou službu zatím nevolal. Začni ukázkou.
- **Piper** (hlas mluvící přímo v počítači) a **Whisper** (přepis s časy slov) jsou možnost, kterou zatím nikdo nezkoušel a nástroj pro ně není.
  Nenabízej je jako hotovou cestu a nic nestahuj bez souhlasu. U českých hlasů Piperu ověř licenci, hlavně před zveřejněním.

## Pro toho, kdo dodělává nástroj
Výsledek je `data/voice.json`: `scenes.<id> = { audio: "voice/<id>.mp3", durationInSeconds, text, voiceId, odhad?, words: [{ word, start, end, quiet?: [od, do] }] }`,
soubor v `public/voice/`. Platí, jen když `text` přesně odpovídá `narrationText`, `voiceId` scénáři a `voice.provider` není `"zadny"`. `odhad: true` = časy nejsou změřené.
Stačí dodat nahrávku a časy slov, zbytek udělá `scripts/hlas-vloz.mjs`. Odhad z ticha počítá `scripts/hlas-casy.mjs`.
