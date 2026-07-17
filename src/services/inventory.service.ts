import { Inventory } from "../models/Inventory";

/**
 * Checks stock for a single product. Checkout calls this once per
 * cart item in a loop -> N+1 queries against the inventory
 * collection. A batched $in query (see checkInventoryBatch) is the
 * fix.
 */
export const checkInventory = async (productId: string, qty: number): Promise<boolean> => {
  const record = await Inventory.findOne({ productId }).lean();
  if (!record) return false;
  return record.stock >= qty;
};

/**
 * Batched version - one query for every product in the cart.
 * Deliberately unused by checkout.controller.ts today.
 */
export const checkInventoryBatch = async (
  productIds: string[]
): Promise<Record<string, number>> => {
  const records = await Inventory.find({ productId: { $in: productIds } }).lean();
  const stockMap: Record<string, number> = {};
  for (const r of records) {
    stockMap[String(r.productId)] = r.stock;
  }
  return stockMap;
};
