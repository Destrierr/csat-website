const photoCache = new Map(); // key: photoPath, value: objectUrl

export function getCachedPhoto(photoPath) {
  return photoCache.get(photoPath) ?? null;
}

export function setCachedPhoto(photoPath, objectUrl) {
  photoCache.set(photoPath, objectUrl);
}
