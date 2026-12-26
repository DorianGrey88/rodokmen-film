# Titulky k filmu

| | |
|---|---|
| **Účel** | aby film sledoval i ten, kdo hůř slyší, neslyší nebo sedí v hluku |
| **Zadání** | kdo je potřebuje, na čem se film pustí (televize, počítač, telefon), jestli stačí řeč, nebo i zvuky |
| **Štáb** | zvukař (popisy zvuků) → kontrola; čte je někdo, kdo film nezná, **bez zvuku** |
| **Brány** | popisy zvuků; ukázka 20 s v obraze; hotový soubor puštěný na cílovém zařízení |
| **Laťka** | s vypnutým zvukem je příběh celý a u žádného titulku se nespěchá |

## Který druh
| Druh | Kdy |
|---|---|
| `film.cs.srt` | přehrávač v počítači nebo televizi; divák si je zapne. Soubor musí ležet vedle videa a jmenovat se stejně |
| `film.cs.vtt` | video na vlastním webu |
| `….nedoslychavi.srt/.vtt` | totéž a navíc zvuky: `[údery kladiva]` |
| video s titulky v obraze | jistota: nic se nezapíná, u promítání pro starší lidi **nejlepší volba** |

## Postup
1. Hlas a zvuky musí být hotové. Časy se berou z nahrávky, u vlastní jsou slova uvnitř věty přibližná. Bez hlasu jsou jen odhad a skript to napíše.
2. `npm run titulky -- --navrh` založí `data/titulky.json` se všemi zvuky filmu. Ke každému napiš, co divák slyší:
   `{ "zvuky": { "kladivo-1": "údery kladiva" }, "hudba": { } }`. Prázdný popis = zvuk se nevypíše.
3. `npm run titulky` → `out/titulky/`.
   Nejdřív proběhne kontrola soukromí nad textem, popisy zvuků i jmény mluvčích. Při nálezu nevznikne nic a předchozí soubory jsou smazané.
4. `npm run titulky -- --vpalit --ukazka 20`, prohlédnout, potom `-- --vpalit` (výchozí je `out/film/film.mp4`).

**Vpalovat jde jen do filmu, který vlastní titulky neukazuje.** Film bez hlasu je má v obraze sám (`voice.captions: "auto"`) a příkaz se zastaví.
Chceš-li je vpálené takhle (třeba s popisy zvuků), nastav `voice.captions` na `"off"`, udělej film znovu a potom vpaluj.

Při každé změně hlasu nebo střihu je vyrob znovu.

## Jak popisovat zvuky
- Jen to, co nese děj nebo náladu. Tikot přes celý film stačí jednou, šustění oděvu vůbec.
- Co je slyšet, ne co si myslet: „bouchnou dveře“, ne „strašidelný zvuk“. Hudbu náladou a nástrojem: „tiché housle“.
- Neprozrazuj: „kroky za dveřmi“, dokud divák neví, čí jsou.
- Opakované rány skript spojí do jednoho titulku a řeč má vždy přednost. Co se nevešlo, vypíše, stejně jako popis zvuku, ke kterému ve filmu chybí nahrávka.

## Pravidla, která skript drží
Nejvýš dva řádky po 42 znacích, asi 17 znaků za vteřinu, aspoň 1,2 s na obrazovce. Řádek ani titulek nekončí předložkou nebo spojkou („v“, „za“, „že“)
a dělí se nejraději za čárkou. Titulek nepřekročí pauzu, aby neprozradil větu dřív, než zazní.
Titulek nahoře, když je dole popisek scény, umí jen VTT a titulky v obraze.

## Typické chyby
- Rozešly se se zvukem, protože jsou ze starší nahrávky.
- Titulky v souboru se na televizi neukázaly. Zkoušej den předem, na tom samém přístroji a z téže flešky.
- Popis zvuků chybí v tichém místě, které stojí celé na zvuku.
- Dvoje titulky přes sebe: film je už má v obraze a přehrávač přidá soubor.

Nevyzkoušeno: televize, flešky a čtení člověkem, který neslyší.
