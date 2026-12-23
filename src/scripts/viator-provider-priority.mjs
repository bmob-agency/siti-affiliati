/**
 * Interleave providers without creating a separate provider section.
 * Each provider keeps its current internal order.
 */
export function interleaveProviderCards(primaryCards, secondaryCards, primaryRun = 2) {
  const primary = Array.from(primaryCards || []);
  const secondary = Array.from(secondaryCards || []);
  const run = Math.max(1, Math.floor(primaryRun) || 1);
  const ordered = [];
  let primaryIndex = 0;
  let secondaryIndex = 0;
  let primarySinceSecondary = 0;

  while (primaryIndex < primary.length || secondaryIndex < secondary.length) {
    const shouldInsertSecondary =
      secondaryIndex < secondary.length &&
      (primaryIndex >= primary.length || primarySinceSecondary >= run);
    if (shouldInsertSecondary) {
      ordered.push(secondary[secondaryIndex++]);
      primarySinceSecondary = 0;
    } else if (primaryIndex < primary.length) {
      ordered.push(primary[primaryIndex++]);
      primarySinceSecondary += 1;
    }
  }

  return ordered;
}
