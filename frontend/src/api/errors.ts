const friendlyMap: Record<string, string> = {
  "invalid credentials": "Email or password is incorrect.",
  "email already registered": "This email is already registered.",
  "refresh token revoked": "Your session expired. Please sign in again.",
  "refresh token expired": "Your session expired. Please sign in again.",
  "invalid refresh token": "Your session expired. Please sign in again.",
  "appointments must start on 30-minute intervals": "Appointments must start on 30-minute intervals.",
  "maximum of 3 appointments allowed": "You can only have up to 3 appointments.",
  "invalid appointment id": "We couldn't find that appointment.",
  "unable to refresh": "Your session expired. Please sign in again."
};

export async function parseApiError(response: Response): Promise<string> {
  const text = await response.text();
  let detail = text;
  try {
    const data = JSON.parse(text) as { detail?: string };
    if (data?.detail) {
      detail = data.detail;
    }
  } catch {
    // Ignore JSON parse errors and keep raw text.
  }
  return normalizeApiError(detail);
}

export function normalizeApiError(detail: string): string {
  const normalized = detail.toLowerCase();
  return friendlyMap[normalized] ?? detail;
}
