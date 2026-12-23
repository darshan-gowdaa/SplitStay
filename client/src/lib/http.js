export async function api(path, data, method = data ? "POST" : "GET", signal) {
  const hasBody = data !== undefined && !["GET", "HEAD"].includes(method);
  const headers = { "X-SplitStay": "1" };
  if (hasBody) headers["Content-Type"] = "application/json";
  const response = await fetch("/api/" + path, {
    cache: "no-store",
    method,
    headers,
    signal,
    body: hasBody ? JSON.stringify(data) : undefined,
  }).catch((error) => {
    if (signal?.aborted) throw error;
    throw Error(
      method === "GET"
        ? "Could not load data. Check your connection."
        : "Could not verify the save. Refresh before trying again.",
    );
  });
  const result = await response.json().catch(() => {
    throw Error(
      "Could not read server response (" +
        response.status +
        "). Refresh before retrying.",
    );
  });
  if (!response.ok)
    throw Object.assign(
      Error(result?.error || "Request failed (" + response.status + ")"),
      { status: response.status },
    );
  return result;
}
