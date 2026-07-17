import { Product, IProduct } from "../models/Product";

/**
 * Fetches a single product from Mongo. No caching - every call is a
 * fresh DB round trip. Called once per cart item from the checkout
 * controller, which is exactly the N+1 pattern this demo is meant to
 * surface (see checkout.controller.ts).
 */
export const getProductById = async (productId: string): Promise<IProduct | null> => {
  return Product.findById(productId).lean<IProduct>();
};

/**
 * The "right" way to fetch many products: one query with $in.
 * Deliberately NOT used by checkout.controller.ts yet - this is the
 * function an optimization pass should introduce a call to, replacing
 * the per-item getProductById loop.
 */
export const getProductsByIds = async (productIds: string[]): Promise<IProduct[]> => {
  return Product.find({ _id: { $in: productIds } }).lean<IProduct[]>();
};

export const getAllProducts = async (): Promise<IProduct[]> => {
  // GET /products - also uncached, hits Mongo on every request.
  return Product.find().lean<IProduct[]>();
};
