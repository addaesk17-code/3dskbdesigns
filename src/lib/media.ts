// ImageKit URL helpers (safe for client and server).

export const IMAGEKIT_ENDPOINT = (process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ?? "").replace(/\/+$/, "");

/** Only accept media that lives on our own ImageKit endpoint. */
export function isOurMediaUrl(url: string): boolean {
  if (!IMAGEKIT_ENDPOINT) return false;
  return url === IMAGEKIT_ENDPOINT || url.startsWith(IMAGEKIT_ENDPOINT + "/");
}

/**
 * Resized image URL. ImageKit picks WebP/AVIF automatically for browsers that
 * support it, so a 6 MB upload is served as a ~100 KB thumbnail.
 */
export function imageUrl(url: string, width: number, quality = 80): string {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}tr=w-${width},q-${quality}`;
}

/** A still frame from a video, for posters and thumbnails. */
export function videoThumbUrl(url: string, width: number): string {
  return `${url}/ik-thumbnail.jpg?tr=w-${width}`;
}
