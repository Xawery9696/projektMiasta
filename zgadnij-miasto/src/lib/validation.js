import { isInPoland } from "./geo";

export function parseNick(value) {
  if (typeof value !== "string") return null;
  const nick = value.trim();
  return nick.length >= 2 && nick.length <= 20 ? nick : null;
}

export function parseGuess(lat, lng) {
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  return isInPoland(lat, lng) ? { lat, lng } : null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(value) {
  return typeof value === "string" && UUID.test(value);
}
