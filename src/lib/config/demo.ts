/**
 * Demo mode enables the one-click /demo login page and the admin "Reset Demo Data"
 * endpoint. It must be OFF on any public deployment.
 */
export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true" || process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}
