/**
 * Pure optimistic cache updates for non-financial household collections.
 * Financial records (expenses, settlements) stay strictly server-confirmed.
 */
export function applyOptimisticUpdate(previous, resource, data, method, user) {
  const [, , collection, recordId, extra] = resource.split("/");
  if (!previous) return null;

  if (collection === "notes") {
    const rows = previous.notes || [];
    if (method === "POST" && !recordId) {
      const next = [
        {
          _id: "opt-note-" + Date.now(),
          text: data.text,
          author: user?.name || "You",
          uid: user?.id,
          pinned: Boolean(data.pinned),
          at: new Date().toISOString(),
          isOptimistic: true,
        },
        ...rows,
      ].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
      return { ...previous, notes: next };
    }
    if (recordId && !extra && method === "DELETE") {
      return { ...previous, notes: rows.filter((row) => row._id !== recordId) };
    }
    if (recordId && !extra && method === "PATCH") {
      const next = rows
        .map((row) => (row._id === recordId ? { ...row, pinned: data.pinned } : row))
        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
      return { ...previous, notes: next };
    }
  }

  if (collection === "shopping-items") {
    const rows = previous.shopping || [];
    if (method === "POST" && !recordId) {
      return {
        ...previous,
        shopping: [
          {
            _id: "opt-shop-" + Date.now(),
            title: data.title,
            isOptimistic: true,
          },
          ...rows,
        ],
      };
    }
    if (recordId && !extra && method === "DELETE") {
      return { ...previous, shopping: rows.filter((row) => row._id !== recordId) };
    }
  }

  if (collection === "chores") {
    const rows = previous.chores || [];
    if (method === "POST" && !recordId) {
      return {
        ...previous,
        chores: [
          {
            _id: "opt-chore-" + Date.now(),
            title: data.title,
            uid: data.uid,
            due: data.due,
            days: Number(data.days) || 0,
            done: false,
            isOptimistic: true,
          },
          ...rows,
        ],
      };
    }
    if (recordId && extra === "completion" && ["POST", "PATCH"].includes(method)) {
      return {
        ...previous,
        chores: rows.map((row) =>
          row._id === recordId ? { ...row, done: true, isOptimistic: true } : row,
        ),
      };
    }
    if (recordId && !extra && method === "PATCH" && data?.uid) {
      return {
        ...previous,
        chores: rows.map((row) =>
          row._id === recordId ? { ...row, uid: data.uid, isOptimistic: true } : row,
        ),
      };
    }
    if (recordId && !extra && method === "DELETE") {
      return { ...previous, chores: rows.filter((row) => row._id !== recordId) };
    }
  }

  return null;
}

export function isOptimisticResource(resource, id) {
  if (!resource.startsWith("households/")) return false;
  const [, flatId, collection] = resource.split("/");
  return (
    flatId === id &&
    (collection === "notes" ||
      collection === "shopping-items" ||
      collection === "chores")
  );
}
