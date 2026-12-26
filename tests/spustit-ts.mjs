// Umožní testům spouštět skripty šablony bez instalace balíčků: Node ≥ 22.18 čte TypeScript sám,
// jen neumí doplnit příponu u „./lib-rodokmen“. Ve filmovém projektu totéž dělá tsx.
import { registerHooks } from "node:module";
registerHooks({
  resolve(cil, kontext, dal) {
    if (/^\.\.?\//.test(cil) && !/\.[a-z]+$/i.test(cil)) {
      try {
        return dal(`${cil}.ts`, kontext);
      } catch {
        // není to .ts, zkusí se původní cesta
      }
    }
    return dal(cil, kontext);
  },
});
