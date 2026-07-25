const productCache = new Map<string, { value: unknown; expiresAt: number }>();
const PRODUCT_CACHE_TTL_MS = 60_000;
export function getProductFromCache(productId: string) {
  const cached = productCache.get(productId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  return null;
}
export function cacheProduct(productId: string, product: unknown) {
  productCache.set(productId, { value: product, expiresAt: Date.now() + PRODUCT_CACHE_TTL_MS });
}