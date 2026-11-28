const API_BASE_URL =
  import.meta.env.VITE_CLIENT_API_URL;

if (!API_BASE_URL) {
  throw new Error(
    "VITE_CLIENT_API_URL is not configured."
  );
}

type RequestOptions = RequestInit & {
  token?: string | null;
};

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    token,
    headers: customHeaders,
    ...requestOptions
  } = options;

  const headers = new Headers(customHeaders);

  headers.set(
    "Content-Type",
    "application/json"
  );

  if (token) {
    headers.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...requestOptions,
      headers,
    },
  );

  const contentType =
    response.headers.get(
      "content-type"
    );

  let data: unknown;

  if (
    contentType?.includes(
      "application/json"
    )
  ) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const error = new Error(
      typeof data === "object" &&
      data !== null &&
      "detail" in data
        ? String(
            (
              data as {
                detail: unknown;
              }
            ).detail
          )
        : "Something went wrong.",
    );

    Object.assign(error, {
      status: response.status,
      data,
    });

    throw error;
  }

  return data as T;
}

export { API_BASE_URL };