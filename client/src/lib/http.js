export async function api(path, data, method = data ? "POST" : "GET") {
  const response = await fetch("/api/" + path, {
    method,
    headers: { "Content-Type": "application/json", "X-SplitStay": "1" },
    body: JSON.stringify(data),
  }).catch(() => {
    throw Error(
      method === "GET"
        ? "Could not load data. Check your connection."
        : "Could not verify the save. Refresh before trying again.",
    );
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
