/**
 * Shared HTTP helpers for calling the Umami REST API.
 *
 * Supports two auth modes:
 * - API key / JWT token: used directly as Bearer token
 * - "username:password" format: authenticates via /api/auth/login to get a fresh token
 */

async function resolveToken(apiUrl: string, apiKey: string): Promise<string> {
  if (!apiKey.includes(":")) {
    // Already a token / API key
    return apiKey;
  }

  // username:password format — login to get a fresh JWT
  const [username, ...rest] = apiKey.split(":");
  const password = rest.join(":"); // password may contain colons
  const url = `${apiUrl.replace(/\/$/, "")}/api/auth/login`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    throw new Error(
      `Umami login failed (${response.status}): ${await response.text()}`
    );
  }

  const data = (await response.json()) as { token?: string };
  if (!data.token) {
    throw new Error("Umami login response missing token");
  }
  return data.token;
}

export async function umamiFetch(
  apiUrl: string,
  apiKey: string,
  path: string
): Promise<unknown> {
  const token = await resolveToken(apiUrl, apiKey);
  const url = `${apiUrl.replace(/\/$/, "")}${path}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Umami API ${path} failed (${response.status}): ${errorBody}`
    );
  }
  return await response.json();
}

export async function umamiPost(
  apiUrl: string,
  apiKey: string,
  path: string,
  body: Record<string, unknown>
): Promise<unknown> {
  const token = await resolveToken(apiUrl, apiKey);
  const url = `${apiUrl.replace(/\/$/, "")}${path}`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Umami API ${path} failed (${response.status}): ${errorBody}`
    );
  }
  return await response.json();
}
