/** Počet se správným tvarem slova: pocet(1, "scéna", "scény", "scén") → „1 scéna“, 3 → „3 scény“, 5 → „5 scén“. */
export const pocet = (
  n: number,
  jeden: string,
  dva: string,
  pet: string,
): string => `${n} ${n === 1 ? jeden : n >= 2 && n <= 4 ? dva : pet}`;
