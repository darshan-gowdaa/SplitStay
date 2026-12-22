export async function api(path, data, method = data ? "POST" : "GET") {
  const response = await fetch("/api/" + path, {
    method,
    headers: { "Content-Type": "application/json", "X-SplitStay": "1" },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
