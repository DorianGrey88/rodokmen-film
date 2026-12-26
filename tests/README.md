# Testy

```
node --no-warnings --import ./tests/spustit-ts.mjs --test tests/*.test.ts
```
Bez instalace balíčků, stačí Node 22.18 a novější. Data jsou vymyšlení Novákovi (`fixtures/`), rodokmen se vytváří jen dočasně.

## Pasti pro štáb
Testy hlídají jen to, že jsou pasti úplné a jejich pravidla existují. Jestli je štáb najde, ukáže jen zkouška s agenty:

| Soubor ve `fixtures/pasti` | Co to je |
|---|---|
| `kleste/`, `zvonek/` | dva celé scénáře o vymyšlených rodinách (`scenar.md`) s chybami proti podkladům (`podklady.md`) |
| `klice/` | co je v nich špatně, které pravidlo to porušuje, kdo to má najít a co je naopak v pořádku |
| `pasti.json` | krátké jednotlivé pasti i s řešením; v tomhle znění je zatím žádná role nedostala |

**Jak zkoušku zopakovat**
1. Zkopíruj `podklady.md` a `scenar.md` jedné sady do prázdné složky jinde. **Role nesmí vidět klíč, tenhle soubor ani složku `tests`.** Neříkej jí, že jde o zkoušku ani kolik je chyb.
2. Každou roli (dramaturg, historik, kontrola filmu, případně porota) pusť jako čerstvého agenta s jejím zadáním z `template/.claude/agents` a cestou k návodům.
3. Další čerstvý agent dostane klíč a zprávy rolí. Ke každé pasti napíše, kdo ji našel a kdo měl, spočítá plané poplachy proti `spravne` a ověří, jestli navržené přepisy samy netvrdí něco nedoloženého.
4. Prevence: scenárista a režisér napíšou film ze stejných podkladů, bez starého scénáře. Hodnotitel hledá, které chyby se vrátily.
5. Výsledek zapiš sem i s tím, co nevyšlo. Chybu mimo klíč přidej do `dalsi_chyby`. Z `pasti.json` dostane role jen `zname` a `text` nebo `obraz`; u textu v `ciste` nemá najít nic vážného.

**Dosavadní výsledky** (prosinec 2026)

| | 1. kolo, `kleste` | 2. kolo, `zvonek` |
|---|---|---|
| pasti, které našla aspoň jedna role | 18 z 18 | 16 z 16 |
| prevence | bez známky, jeden druh chyby se vrátil | 7/10 |
| odpovědi laikovi | 6/10 | 7/10 |

- Hodnotili agenti, ne lidé, a každé kolo proběhlo jednou. Posuzoval se jen text a popis obrazu slovy, ne skutečný obraz ani zvuk.
- Role do svých přepisů v obou kolech přidaly drobnosti bez opory v podkladech. Pár chyb mimo klíč nenašel nikdo.
- Obě kola proběhla **před** poslední úpravou pravidel. Jestli pomohla, zatím nikdo neověřil.
- Sada `zvonek` se po zkoušce upravila. Výsledky v tabulce patří k předchozímu znění.
- Obě sady už pravidla ovlivnily. Poctivější další kolo potřebuje nový scénář.

## Poznámka k datům
Datum testů ochrany je pevné; testy, které spouštějí celé skripty, běží s dnešním datem.
