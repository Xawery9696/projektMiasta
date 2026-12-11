import { POLAND_BOUNDS } from "./geo";

export function isNickValid(nick) {
  if (typeof nick !== "string") return false;
  const length = nick.trim().length;
  return length >= 2 && length <= 20;
}

export function isGuessValid(lat, lng) {
  if (typeof lat !== "number" || typeof lng !== "number") return false;

  const southWest = POLAND_BOUNDS[0];
  const northEast = POLAND_BOUNDS[1];

  return lat >= southWest[0] && lat <= northEast[0] && lng >= southWest[1] && lng <= northEast[1];
}
