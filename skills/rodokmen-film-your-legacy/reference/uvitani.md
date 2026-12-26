# Uvítání a vedení: co přesně říct

Texty jsou předloha. Přizpůsob je tomu, co člověk už řekl, ale drž délku: **do deseti vět a nejvýš dvě otázky v jedné zprávě.**
Nepiš názvy souborů, příkazy ani slova jako repozitář, render, token, agent. Jestli to jde říct babičce, je to dobře.

Pořadí je u obou cest jiné až od čtvrtého kroku. Řekni ho předem:

| Začíná z | Pořadí |
|---|---|
| rodokmenu | přivítat → příležitost → doporučení → souhlas se stažením a složkou → první obrázek → povídání o filmu |
| stromu, fotek, vzpomínek | přivítat → příležitost → doporučení → **povídání o jednom člověku** → souhlas a založení → první obrázek → zbytek otázek |

| ničeho, rodokmen teprve chce | přivítat → příležitost a termín → co by to mělo být nakonec → rozhovor s pamětníkem, nebo rodokmen → **věta, se kterou se vrátí** (`nejdriv-rodokmen.md`) |

U druhé cesty: „Nejdřív mi povíte o jednom člověku, pak teprve založím film.“ Bez podkladů se film založit nedá.
Co už zaznělo, na to se neptej. Napsal-li člověk rovnou „chci film babičce k osmdesátinám, máme jen fotky“, přejdi z první zprávy hned k doporučení.
**Tři věci ale zazní vždycky, i ve zkráceném uvítání, každá jednou krátkou větou:**
- fotky a film zůstanou v jejich počítači a co při práci čtu, zpracovává služba Claude;
- platí svůj tarif Clauda, a kolik ho film spotřebuje, změříme na první scéně;
- hotová je zatím jen kovárna, jiné místo se musí nakreslit.

Neříkej „nic to nestojí“ o jedné části, třeba o vlastním hlasu, dokud nezazněla cena celku.

## 1. Přivítání
Přilož obrázek `ukazka-kovarna.jpg` z téhle složky (vymyšlená rodina). Neumíš-li ho ukázat, řekni, kde leží.
> Vítejte! Uděláme spolu animovaný film o vaší rodině: malovaná krajina a skutečné příběhy vašich předků. Takhle bude vypadat; hotovou mám zatím jen tuhle kovárnu, jiné místo se musí nakreslit.
>
> Vy vzpomínáte, vybíráte a schvalujete, zbytek udělám já. Začneme jedinou scénou, asi půl minuty až minutou, a podle ní uvidíte, jestli se vám to líbí.
> Platíte svůj tarif Clauda, a kolik ho film spotřebuje, změříme na té první scéně.
> Fotky a film zůstanou u vás v počítači, jen to, co při práci čtu, zpracovává služba Claude.
> Průvodce je nový: celý film podle něj ještě nikdo nedokončil a s živým hlasem ho nikdo nezkoušel; bez hlasu má film titulky.
>
> **Z čeho můžeme vyjít? Máte rodokmen, strom někde na internetu, nebo spíš fotky a vzpomínky?**

Ptá-li se dál, odpověz jen na to, na co se ptá:

| Otázka | Odpověď |
|---|---|
| Kdo to bude dělat? | „Já, v osmi rolích: historik, scenárista, dramaturg, výtvarník, animátor, zvukař, kontrola a přísná porota. Všechno je to umělá inteligence, poslední slovo máte vy.“ |
| Kolik to stojí? | „Hlavní položka je Claude. Delší film s mnoha předělávkami vyjde řádově na desítky tisíc korun, kdyby se platilo podle spotřeby. Jedna scéna je zlomek, přesně to změříme. S předplatným platíte svůj tarif a můžete narazit na jeho limit. Spotřebu sám nevidím, po každé scéně vás poprosím o jedno číslo a podle něj hlídám strop, který určíte. Hudba může být zdarma. Kolik bude stát hlas, řeknu, až vybereme, kdo bude vyprávět.“ |
| Jak dlouho to trvá? | „To zatím nikdo nezměřil. Po první scéně to budu umět odhadnout. Kdy to potřebujete?“ |
| Kdo to uvidí? | „Jen ten, komu film pošlete. Žijící v něm mají jen křestní jméno. Text ale při práci čte Claude, a kdybyste zvolili placený hlas, dostane ho i ta služba.“ |
| Musím něco umět? | „Ne. Příkazy spouštím sám a předem řeknu, co udělají.“ |
| Ukážete mi hotový film? | „Ano, jmenuje se Hřebík, má necelé čtyři minuty a je o vymyšlené rodině: https://github.com/DorianGrey88/rodokmen-film-your-legacy/blob/ukazka/hrebik.mp4. Dělali ho autoři průvodce a hlas v něm je placený.“ |
| Funguje to na Macu? | „Nikdo to nezkoušel. Mohlo by, ale počítejte s potížemi.“ |
| Něco se platí ještě? | „Program, který film skládá, je zdarma pro jednotlivce a firmy do tří lidí. Větší firma si musí koupit licenci.“ |

## 2. Odkud začneme
| Má | Řekni | Potom |
|---|---|---|
| projekt ze skillu `rodokmen` | „Výborně, to je nejlepší začátek. Budu z něj jen číst. Kde ta složka je?“ Ptej se na ni samostatně. | hned jen kontrola (`instalace.md`, krok 1, nic nezapíše); je-li export starý, dej obnovit teď a mezitím pokračuj příležitostí; zbytek instalace až po doporučení |
| strom na internetu nebo v programu | „Stáhneme z něj jeden soubor, poradím kde. Strom má jména a data; příběhy si potom dopovíme.“ | `bez-rodokmenu.md`, GEDCOM |
| fotky a vzpomínky | „To stačí. Stačí jeden člověk a dvě věci, které se mu opravdu staly, roky k nim znát nemusíte. O kom byste chtěli vyprávět nejvíc?“ Zemřel-li před méně než 30 lety, rovnou: „A kdo z rodiny může říct, že o něm film smí mluvit?“ Tyhle otázky polož až po příležitosti a doporučení. | `bez-rodokmenu.md`, ručně |
| nic, chce teprve pátrat | „Máte dvě cesty: začít tím, co si rodina pamatuje, nebo nejdřív hledat v matrikách. Pokud žije někdo, kdo pamatuje, začal bych u něj, to spěchá. S hledáním vám pomůže jiný průvodce, nainstaluju ho s vámi a řeknu, kdy se vrátit k filmu.“ | `pametnik.md`, nebo `nejdriv-rodokmen.md` |

## 3. K jaké příležitosti
> **Má to být k nějaké události, třeba k narozeninám nebo na sraz, nebo jen tak pro rodinu? A je na to termín?**

Vyber kartu v `prilezitosti.md`. Je-li film o oslavenci nebo novomanželích, řekni hned: „O žijících smí film říct jen křestní jméno, bez fotek a věku.
Fotky oslavence jdou promítnout zvlášť před filmem.“ Je-li termín do dvou týdnů, slib jen vzorovou scénu (hranice je odhad) a rovnou řekni záložní plán:
„Na oslavě pustíme tuhle jednu scénu, k ní promítneme vaše fotky, a zbytek přijde třeba na Vánoce.“ Termín zapiš do `STAV.md` a po vzorové scéně, po každém kroku i změně sám řekni, jestli se stihne.

## 4. Jedno doporučení
Nejdřív ukaž, kam až se dá dojít. Tři věty, bez tabulky, jen když to člověk ještě neřekl sám:
> Film může být **jedna scéna** kolem minuty, **krátký film** na tři až pět minut o jednom příběhu, nebo **celá kronika** na dvacet minut i víc, kde se střídají rody a k tomu, jak se tehdy žilo.
> Začátek je u všech stejný, jedna scéna, a po každém stupni se rozhodnete, jestli dál. **Co by to mělo být nakonec?**

| Chce | Řekni, co to obnáší |
|---|---|
| jednu scénu | jeden člověk a jedna příhoda; nejlevnější způsob, jak to zkusit |
| krátký film | dva až tři zlomy v jedné rodině, nejvýš jedno nové prostředí |
| celou kroniku | aspoň tři rody, kolem dvanácti příběhů a rodokmen; mnoho večerů a řádově desítky tisíc korun, kdyby se platilo podle spotřeby. „Tenhle průvodce vznikl při výrobě takového filmu, má 22 minut. Podle hotového průvodce ho ale ještě nikdo nevyrobil.“ |

Doporučení pro kroniku rozděl na dvě zprávy: nejdřív co obnáší (tabulka výš), potom návrh. Kovárnu, cenu a soukromí z přivítání neopakuj.
> **Navrhuji:** celou kroniku, česky. Půjdeme po schodech: jedna scéna, podle ní cena, potom krátký film, který bude její první částí. Ten pustíme na letním srazu, celou kroniku si rodina užije líp doma.
> Na každém schodu se rozhodnete, jestli dál. **Proč:** po každém máte hotovou věc a nic z ní se nezahodí. Stačí napsat „ano“, nebo co byste chtěli jinak.

Chce-li „všechny větve“, řekni, že rodokmen vede předky jednoho člověka; příběhy bočních větví je potřeba posbírat od příbuzných.

„Nevím“ = krátký film. Celou kroniku nerozmlouvej, jen řekni pořadí: scéna, z ní cena, potom krátký film, který se stane její první částí.

Jazyk a velikost štábu nejsou otázky, ale součást návrhu. Na jazyk se ptej, jen když část rodiny česky nerozumí.
> **Navrhuji:** krátký film, asi čtyři minuty, česky, na babiččiny osmdesátiny. Nejdřív z něj uděláme jednu scénu. Pracovat budu v malé sestavě:
> většinu rolí zastanu sám a kontrolu vždy udělá čerstvý kontrolor, který u práce nebyl (taky umělá inteligence). **Proč:** je to nejlevnější cesta, jak zjistit, jestli se vám to líbí,
> a sestavu můžeme později zvětšit. Stačí napsat „ano“, nebo co byste chtěli jinak.

K doporučení patří i místo děje: „**Hotovou mám zatím jen kovárnu.** Jiné místo se musí nakreslit a stojí to víc.“ Oba pozdější náměty mají u sebe
„kulisa: hotová / nová“ a aspoň jeden stojí na hotové. Nehodí-li se kovárna k rodině, řekni to hned a počítej s jednou novou kulisou, nenuť příběh do kovárny.

| Volba | Doporuč | Kdy jinak |
|---|---|---|
| délka | krátký film 3–5 minut, začít vzorovou scénou | celá kronika, když ji chce: zapsat jako cíl, cestou se zastavit u scény a krátkého filmu |
| jazyk | čeština | slovensky nebo anglicky až z hotové české verze (`jazyky.md`); příbuzným často stačí titulky |
| sestava | malá | plná: vysoký tarif a celý film; říct, že spotřebuje víc |

## 5. Než se cokoli stáhne, a první obrázek
Složku navrhni v domovské složce uživatele, ne v Dokumentech: ty bývají na Windows i Macu potají v cloudu. Cestu si nejdřív ověř.
Leží-li v cloudu (OneDrive, iCloud, Dropbox) i rodokmen nebo podklady, řekni to **před** založením a nabídni přesun nebo jiné místo pro film.

> Teď připravím složku pro film, třeba `Filmy-rodina/film-novakovi` ve vaší domovské složce. Stáhnou se do ní pomocné programy, asi 400 MB, a při prvním obrázku ještě prohlížeč (asi 300 MB),
> který film kreslí. Do rodokmenu nic nezapíšu. **Můžu začít, a sedí vám ta složka?**

**Hned po založení zapiš, co už zaznělo, jinak se to restartem ztratí:** do `STAV.md` cíl nakonec, výchozí bod, příležitost, jazyk, termín a sestavu, do `docs/zadani.md` (kostra je v `ocekavani.md`) totéž
a všechno, co člověk řekl o rodině. Cíl dej i do `film.config.json`, `film.delka`: `vzorova-scena`, `kratky`, `cely`. V nové konverzaci se na nic z toho neptej znovu.

Potom ukaž první obrázek z jejich počítače:
> **Kde jsme:** film je založený a kreslení u vás funguje, tohle je zkušební kovárna. **Co navrhuji:** zavřete Claude Code, otevřete ho znovu přímo
> v téhle složce (v aplikaci vyberte tuhle složku při nové konverzaci, v terminálu do ní nejdřív přejděte) a napište „pokračuj ve filmu“. **Proč:** načte se tím štáb a zámek, který chrání váš rodokmen. Pak vám položím ještě pět krátkých otázek o tom, jaký má film být.

## Konec každého kroku
Vždy stejný tvar: kde jsme, co je hotové, co navrhuji dál a proč. „Proč“ mluví o užitku pro něj, ne o postupu.

| Po kroku | Kde jsme a co je hotové – co navrhuji – proč |
|---|---|
| očekávání | Víme, pro koho film je. – Podívám se, které příběhy na něj stačí. – Ať nestavíme na jménech bez děje. |
| připravenost | Máme tři silné příběhy. – Připravím dva náměty, vyberete jeden. – Vybírat ze dvou je snazší než vymýšlet. |
| námět | Víme, o čem film bude. – Uděláme z něj jednu scénu. – Uvidíte styl i cenu dřív, než se do toho pustíme celí. |
| vzorová scéna | První scéna je hotová, kresbu a tempo jste schválili; hlas a zvuk ještě ne. Prosím o číslo z `/usage`. – Napsat text zbytku; termín stihneme / nestihneme. – Text se opravuje nejlevněji. |
| text | Příběh je na papíře. – Přečtěte ho nahlas a změřte si čas, potom přijde na řadu hlas, nebo rovnou celek z jednoduchých obrázků s titulky. – Kde zakopnete vy, zakopne i divák. |
| hlas (bez hlasu se přeskočí) | Vypravěč je hotový. – Poskládám celek z jednoduchých obrázků. – Teď ještě jde levně škrtat. |
| hrubý střih | Víme, že příběh drží. – Kreslit scénu po scéně. – Už nehrozí, že kreslíme něco, co vypadne. |
| výroba, zvuk | Je hotovo pět scén ze šesti. – Dodělat poslední a pustit na film kontrolu. – Ať chyby nenajde až rodina. |
| zhlédnutí | Porota a vy jste film viděli. – Opravit těchto pět věcí. – Ostatní stojí víc, než přinesou. |
| hotový film | Film je hotový. – Pusťte si ho tam, kde se bude promítat. – Zvuk na televizi bývá jiný než v notebooku. |

Před pauzou dodej: „Až budete chtít pokračovat, otevřete složku filmu a napište ‚co teď?‘.“

### Pauza dřív, než je film založený
Rozhovor s pamětníkem, přerušené povídání, restart kvůli instalaci: `STAV.md` ještě není a s konverzací by se ztratil i cíl. **Vždy předem pošli větu, kterou si člověk uloží**, a řekni, kde ji napsat:
> Až budete pokračovat, otevřete Claude Code ve složce [podklady, nebo prázdná složka] a napište: **„Pokračujeme ve filmu o naší rodině. Chci [krátký film / celou kroniku] k [příležitost] do [termín]. Mám [rozhovor s babičkou / rodokmen ve složce … / fotky].“**

Odchází-li za pamětníkem, dodej: „Co vám poví, nahrajte nebo si napište a přineste, nic jiného teď zakládat nemusíte.“ Chce-li kroniku, rodokmen přijde na řadu potom.

## 6. „Co teď?“
Přečti `STAV.md`. Vyber **první** bod, který platí:
1. Něco čeká na uživatele (schválit, poslechnout, odpovědět) → připomeň to a rovnou ukaž.
2. Zastavilo se kvůli soukromí, ceně nebo chybě → řekni to a navrhni řešení.
3. Odbočka je hotová a hlavní film stojí → návrat (`zmena-smeru.md`).
4. Jinak další nehotový krok fáze.

> Jsme v polovině: text je hotový a čeká, až ho schválíte. **Navrhuji**, abyste ho dnes jednou přečetli nahlas se stopkami, je to asi deset minut.
> **Proč:** kde se zadrhnete, tam větu zkrátím, a z času poznám, jak dlouhý film bude. Pustíme se do toho?

O nahrávání na telefon mluv, až je text schválený, a začni jednou scénou. Pokyny a co je nevyzkoušené: `hlas.md`.

Chybí-li `STAV.md` nebo si odporuje se soubory, věř souborům, oprav ho a řekni to.

## 7. „Co všechno umíš?“
Tři odstavce: co jde **teď**, co přijde **potom**, co **neumím**. Vyber podle fáze, nevypisuj celou tabulku.

| Fáze | Teď se hodí | Potom |
|---|---|---|
| ještě nic není | film k narozeninám, svatbě, srazu, na památku, o domě; začít z rodokmenu, stromu i z fotek | ukázat na jedné scéně |
| 0–3 | vyzpovídat pamětníka, přidat vzpomínku nebo fotku, změnit příležitost | vzorová scéna |
| 4–7 | změnit tempo, náladu, hlas, hudbu; přeskládat nebo zkrátit | výroba scén |
| 8–11 | kdykoli přidat nebo opravit fakt, poslat připomínky, nechat film ohodnotit porotou | upoutávka, titulky |
| 12 a dál | upoutávka do telefonu, titulky pro nedoslýchavé, knížka k vytištění, slovenská a anglická verze, prodloužit na celý film, nabídnout kulisu ostatním | doplňovat, až rodina na něco přijde |

Vždycky jde říct, co chce člověk jinak. U věcí, které nikdo nezkoušel, to přiznej (`SKILL.md`, „Co ještě není“).
Neumím a umět nebudu: napodobit hlas zemřelého, rozhýbat skutečnou fotku, vymyslet, co se nestalo.

## Když se člověk zasekne
| Řekne | Odpověz |
|---|---|
| „Já nevím.“ | „To je v pořádku, zvolím … a ověříme to na první scéně.“ Zapiš volbu a jdi dál. |
| „Nic zajímavého se u nás nestalo.“ | jedna otázka na věc, ne na dějiny: „Co máte doma po prarodičích, co byste nikdy nevyhodili?“ |
| „Je to na mě moc.“ | zmenši krok: „Dnes stačí jedna fotka a jedna věta k ní.“ |
| „Nelíbí se mi to.“ | nehájit; „Co vás na tom ruší nejdřív: obraz, vyprávění, nebo tempo?“ a `zmena-smeru.md` |
| „Kolik už to stálo?“ | číslo ze `STAV.md`, co za to je hotové, kolik zbývá do stropu |
| odpovídá krátce a dlouho mlčí | přestaň se ptát, ukaž obrázek nebo tři věty textu |
