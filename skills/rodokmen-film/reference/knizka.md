# Knížka z filmu

| | |
|---|---|
| **Účel** | aby příběh zůstal na poličce i bez obrazovky; dobrý dárek k promítání |
| **Zadání** | komu a kolik kusů, formát, kde se vytiskne, dokdy |
| **Štáb** | scenárista (texty ke čtení) → historik (prameny) → dramaturg → režisér (obrázky) → kontrola |
| **Brány** | texty; malý náhled PDF; **jeden vytištěný kus**; teprve potom celý náklad |
| **Laťka** | kdo film neviděl, pochopí ji; u každé kapitoly je vidět, co je doložené a co vyprávění |

## Postup
1. `npm run knizka -- --navrh` založí `data/knizka.json`: kapitoly podle scén, texty z vyprávění.
2. **Texty přepiš ke čtení.** Mluvená věta v knize nefunguje: „Slyšíte to?“ nemá co znít. Letopočty zpátky na číslice.
3. Ke každé kapitole vyber 1–2 obrázky (`kotva` a posun `s`), popisek a `prameny`. Co je jen rodinné vyprávění, tak napiš.
4. `npm run knizka` → `out/knizka/knizka.pdf`. Při úpravách textu `-- --jen-text`, je to rychlé.
5. Projdi celé PDF na obrazovce po dvojstranách, potom vytiskni jeden kus.

| Formát | Kdy |
|---|---|
| `a4` na šířku | nejblíž obrazu filmu, obvyklý u fotoknih |
| `a5` | levný tisk doma nebo v kopírce |
| `ctverec` | dárková knížka |

`spadavkaMm` je přesah obrázku za okraj, který tiskárna ořízne. Obvykle 3, doma na vlastní tiskárně 0. Zeptej se tiskárny.

## Co dělá skript
Obrázek vlevo, text vpravo, kapitola začíná vždy na dvojstraně. Počet stran je dělitelný čtyřmi. Předložky nezůstávají na konci řádku,
písma jsou v PDF vložená, na konci jsou prameny a tiráž. Obrázky dělá ze scén znovu, ve větším rozlišení a bez titulků;
pod 250 bodů na palec varuje. Obálku a značky ořezu neumí, barvy jsou pro obrazovku (RGB) – většina digitálních tiskáren je tak bere, ověř to.

## Typické chyby
- Opsané vyprávění místo textu ke čtení.
- Tmavé noční scény na papíře zčernají. Proto jeden kus na zkoušku.
- Obrázek vydávaný za skutečnou podobu předka (PRA-05, PRA-11); v tiráži má být, že jsou kreslené.
- Knížka jde z ruky do ruky a nejde vzít zpátky: žijící jen křestním jménem, bez dat a bez fotek, stejně jako ve filmu (PRA-08); citlivé věci jen se souhlasem rodiny (PRA-09).
- Prameny „viz rodokmen“. Napiš knihu, rok a archiv, ať to vnuk najde.

Nevyzkoušeno: skutečný tisk a delší knížka než 16 stran.
