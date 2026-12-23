// One place for all backend calls
export async function api(path, { method = "GET", body, token } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      data.errors?.map((e) => e.msg).join(". ") ||
      data.message ||
      "Request failed. Check that the backend is running.";
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }
  return data;
}
