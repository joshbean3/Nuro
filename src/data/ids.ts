let counter = 0;

/** Sortable, collision-resistant local id (no network, no native crypto needed). */
export function newId(): string {
  counter = (counter + 1) % 1296;
  return (
    Date.now().toString(36) +
    counter.toString(36).padStart(2, '0') +
    Math.random().toString(36).slice(2, 8)
  );
}
