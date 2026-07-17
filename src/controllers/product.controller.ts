import { Request, Response } from "express";
import { getAllProducts } from "../services/product.service";

/**
 * GET /products
 * Uncached product catalog listing - every request hits Mongo. A
 * good candidate for a short-TTL Redis cache since the catalog
 * barely changes between requests.
 */
export const listProducts = async (_req: Request, res: Response) => {
  try {
    const products = await getAllProducts();
    return res.status(200).json({ products });
  } catch (err) {
    console.error("[products] failed", err);
    return res.status(500).json({ error: "Failed to fetch products" });
  }
};
