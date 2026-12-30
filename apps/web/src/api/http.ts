const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export function getToken(): string {
  return localStorage.getItem("access_token") ?? "";
}

export function setToken(token: string): void {
  localStorage.setItem("access_token", token);
}

export async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...options.headers
      }
    }
  );

  if (!response.ok) {
    const message = await response.text();

    throw new Error(
      `HTTP ${response.status}: ${message}`
    );
  }

  return response.json() as Promise<T>;
}