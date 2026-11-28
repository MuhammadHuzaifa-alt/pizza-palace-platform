const API_BASE_URL =
  import.meta.env.VITE_ADMIN_API_URL;

if (!API_BASE_URL) {
  throw new Error(
    "VITE_ADMIN_API_URL is not configured."
  );
}

const API_ORIGIN =
  new URL(API_BASE_URL).origin;

export {
  API_BASE_URL,
  API_ORIGIN,
};

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "manager" | "staff";
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

interface AdminLoginResponse {
  message: string;
  admin: AdminUser;
  access: string;
  refresh: string;
}

interface AdminMeResponse {
  admin: AdminUser;
}

export interface AdminRequestOptions
  extends RequestInit {
  token?: string | null;
}

export async function adminRequest<T>(
  endpoint: string,
  options: AdminRequestOptions = {}
): Promise<T> {
  const {
    token,
    headers,
    body,
    ...requestOptions
  } = options;

  const requestHeaders = new Headers(
    headers
  );

  const isFormData =
    body instanceof FormData;

  if (!isFormData) {
    requestHeaders.set(
      "Content-Type",
      "application/json"
    );
  }

  if (token) {
    requestHeaders.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...requestOptions,
      body,
      headers: requestHeaders,
    }
  );

  const contentType =
    response.headers.get("content-type");

  const data = contentType?.includes(
    "application/json"
  )
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "detail" in data
        ? String(data.detail)
        : typeof data === "object" &&
            data !== null &&
            "message" in data
          ? String(data.message)
          : typeof data === "object" &&
              data !== null
            ? Object.values(data)
                .flat()
                .map(String)
                .join(" ")
            : "Admin API request failed.";

    throw new Error(message);
  }

  return data as T;
}

export async function adminLogin(
  email: string,
  password: string
): Promise<AdminLoginResponse> {
  return adminRequest<AdminLoginResponse>(
    "/auth/login/",
    {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );
}

export async function getAdminMe(
  token: string
): Promise<AdminMeResponse> {
  return adminRequest<AdminMeResponse>(
    "/auth/me/",
    {
      method: "GET",
      token,
    }
  );
}

export async function refreshAdminToken(
  refresh: string
): Promise<{ access: string }> {
  return adminRequest<{ access: string }>(
    "/auth/refresh/",
    {
      method: "POST",
      body: JSON.stringify({
        refresh,
      }),
    }
  );
}

export async function adminLogout(
  token: string
): Promise<void> {
  await adminRequest(
    "/auth/logout/",
    {
      method: "POST",
      token,
    }
  );
}