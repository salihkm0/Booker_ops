import { Platform } from "react-native";

/**
 * Resolve the NestJS API base URL for Android, iOS, and physical devices.
 * Physical devices must set EXPO_PUBLIC_API_URL to the machine LAN IP.
 */
export function resolveMobileApiUrl(): string {
  const rawUrl: unknown = process.env.EXPO_PUBLIC_API_URL;
  const configured = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (configured) return configured.replace(/\/+$/, "");

  return Platform.OS === "android" ? "http://10.0.2.2:4000" : "http://localhost:4000";
}
