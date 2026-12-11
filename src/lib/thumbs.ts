// Card imagery: the portfolio photos (small size), cycled in a fixed order so captures stay repeatable.
import { PHOTOS, img } from "./photos";

const POOL = PHOTOS.filter((p) => p.niche !== "avatar");

export function thumb(i: number, size: "lg" | "sm" = "sm") {
  return img(POOL[i % POOL.length].slug, size);
}
