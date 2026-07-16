const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl) {
  console.warn("EXPO_PUBLIC_API_URL is not set. The mobile app will use localhost.");
}

const baseUrl = (apiUrl ?? "http://localhost:4000").replace(/\/$/, "");

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {})
    }
  });

  const body = (await response.json().catch(() => ({}))) as T & { message?: string };

  if (!response.ok) {
    throw new Error(body.message ?? `Request failed with status ${response.status}`);
  }

  return body;
}

async function authenticatedRequest<T>(path: string, accessToken: string, options: RequestInit = {}) {
  return request<T>(path, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.headers ?? {})
    }
  });
}

export function sendOtp(email: string) {
  return request<{ ok: boolean; message: string }>("/auth/send-otp", {
    method: "POST",
    body: JSON.stringify({ email })
  });
}

export function verifyOtp(email: string, code: string) {
  return request<{
    user: { id: string; email: string; fullName: string | null; universityId: string | null; verificationStatus: string };
    accessToken: string;
    refreshToken: string;
  }>("/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({ email, code, deviceName: "Expo Go" })
  });
}

export function getCurrentUser(accessToken: string) {
  return authenticatedRequest<{
    id: string;
    email: string;
    fullName: string | null;
    phoneNumber: string | null;
    gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY" | null;
    universityId: string | null;
    verificationStatus: string;
  }>("/users/me", accessToken);
}

export function updateProfile(
  accessToken: string,
  profile: { fullName: string; phoneNumber?: string; gender: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY"; universityId: string }
) {
  return authenticatedRequest("/users/me/profile", accessToken, {
    method: "PUT",
    body: JSON.stringify(profile)
  });
}
