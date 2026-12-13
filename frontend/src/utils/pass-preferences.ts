export type PassDensity = "comfortable" | "compact";

const PASS_DENSITY_KEY = "eventdesk_pass_density";

export function getPassDensity(): PassDensity {
  return window.localStorage.getItem(PASS_DENSITY_KEY) === "compact"
    ? "compact"
    : "comfortable";
}

export function savePassDensity(density: PassDensity): void {
  window.localStorage.setItem(PASS_DENSITY_KEY, density);
}
