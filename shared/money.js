/** Allocate integer paise proportionally, breaking equal remainders by member ID. */
export function allocatePaise(total, entries) {
  if (
    !Number.isSafeInteger(total) ||
    total < 0 ||
    !Array.isArray(entries) ||
    entries.length === 0
  )
    throw new Error("Invalid total or members");
  const ids = new Set();
  for (const entry of entries) {
    if (
      typeof entry.id !== "string" ||
      !entry.id ||
      ids.has(entry.id) ||
      !Number.isSafeInteger(entry.weight) ||
      entry.weight < 0
    )
      throw new Error("Invalid member or weight");
    ids.add(entry.id);
  }
  const weightTotal = entries.reduce(
    (sum, entry) => sum + BigInt(entry.weight),
    0n,
  );
  if (weightTotal === 0n)
    throw new Error("At least one weight must be positive");
  const allocations = entries.map(({ id, weight }) => {
    const product = BigInt(total) * BigInt(weight);
    return {
      id,
      amount: Number(product / weightTotal),
      remainder: product % weightTotal,
    };
  });
  const remaining =
    total - allocations.reduce((sum, entry) => sum + entry.amount, 0);
  const ranked = [...allocations].sort((a, b) =>
    a.remainder === b.remainder
      ? a.id < b.id
        ? -1
        : a.id > b.id
          ? 1
          : 0
      : a.remainder > b.remainder
        ? -1
        : 1,
  );
  for (let i = 0; i < remaining; i++) ranked[i].amount++;
  return allocations.map(({ id, amount }) => ({ id, amount }));
}
