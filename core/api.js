// Generic REST API wrapper. Point this at your SQL-backed API.

const CONFIG = {
  baseUrl: "", // e.g. "https://your-api.example.com"
};

async function request(method, path, body) {
  if (!CONFIG.baseUrl) {
    // Frontend-only demo mode.
    throw new Error("API baseUrl not configured; running in mock/demo mode.");
  }

  const res = await fetch(CONFIG.baseUrl + path, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body),
  put: (path, body) => request("PUT", path, body),
  delete: (path) => request("DELETE", path),
  config: CONFIG
};

