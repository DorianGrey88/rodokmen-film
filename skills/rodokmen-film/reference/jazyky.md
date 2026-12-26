# Film v jiném jazyce (slovenština, angličtina)

| | |
|---|---|
| **Účel** | aby film pochopili příbuzní, kteří česky nemluví |
| **Zadání** | pro koho, jestli stačí titulky, nebo i hlas; kdo z rodiny jazyk zná a přečte to |
| **Štáb** | scenárista (překlad) → historik (reálie) → dramaturg → zvukař → kontrola; **rodilý mluvčí čte celý text** |
| **Brány** | hotová česká verze; přeložený text; vzorek hlasu; hotový film |
| **Laťka** | text zní, jako by v tom jazyce vznikl; obraz sedí na slova stejně jako v originále |

Nejdřív se zeptej, jestli nestačí titulky: je to zlomek práce. Slovák česky obvykle rozumí; slovenská verze je spíš pozornost než nutnost.

## Postup
1. Česká verze musí být schválená. Každá pozdější změna se překládá znovu.
2. `npm run jazyk -- sk --navrh` založí `data/script.sk.json` vedle scénáře. U každého textu je `puvodni` a prázdné `preklad`.
3. Přelož vyprávění, texty na obrazovce, kotvy a pauzy. **Kotva je jedno slovo z přeloženého vyprávění**, na které se má stát totéž co v originále.
   Opakuje-li se slovo, doplň `n` (kolikátý výskyt).
4. `npm run jazyk -- sk` zkontroluje: co chybí, co po změně originálu zastaralo, kotvy, číslice, délku.
5. `npm run jazyk -- sk --sloz` vytvoří vedlejší složku `<film>-sk`. V ní `npm run check`, `npm run soukromi`, náhled.
6. Hlas podle `hlas.md`, namluvený **ve vedlejší složce**. Do té doby film běží s titulky.
7. Titulky, upoutávka a knížka se v ní zadávají zvlášť, rovnou v novém jazyce.

Vedlejší složku neupravuj, další `--sloz` ji přepíše. Zůstane jen hlas, výstupy a jejich zadání. Před smazáním odstraň nejdřív odkaz `node_modules`, míří do původního filmu.

## Překlad
- Překládej smysl a rytmus, ne slova. Angličtina bývá delší: krať, nezrychluj.
- **Jména se nepřekládají.** Václav Novák není Wenceslas Newman. Manželka zůstává Nováková, jednou stačí vysvětlit proč.
- **Slovenština:** skloňuj po slovensku (Václav Novák, bez Václava Nováka, s Václavom Novákom; Novákovci). Pozor na slova, která se jen podobají, a na češtinu, která projde bez povšimnutí.
- **Angličtina:** jména bez koncovek, i když je česká věta skloňuje; přivlastnění „Václav's“. Hlasu napiš výslovnost do `voice.pronounce`.
- Kontrola soukromí pozná jméno v základním tvaru, slovenské pádové tvary nemusí. Žijící projdi očima.

## Reálie
| Česky | Slovensky | Anglicky |
|---|---|---|
| matrika | matrika | parish register |
| kovárna | vyhňa, kováčska dielňa | forge |
| čp. 12 | č. d. 12 | house No. 12 |
| podruh | želiar; ne vždy totéž, ověř | lodger, landless labourer |
| sedlák | gazda, sedliak | farmer |

Co cizinec nezná (robota, Štěpán, Sokol), vysvětli třemi slovy ve větě, nebo vypusť. Ne poznámkou.
Dějiny nejsou všude stejné: letopočet, který Čech zná ze školy, v angličtině nic neřekne. Napiš, co se stalo.

## Typické chyby
- Doslovný překlad s českým slovosledem.
- Kotva na slově, které je v překladu na konci věty, a obraz přijde pozdě. Projdi `npm run nahled -- 1 --kotvy`.
- Český nápis zůstal v kresbě. Texty patří do scénáře nebo `src/texty.ts`.
- Hlas čte česká jména anglicky.

Vyzkoušeno: slovenské a anglické složení jedné scény bez hlasu. Nevyzkoušeno: cizí hlas, kontrola rodilým mluvčím. Slova v tabulce ověř.
