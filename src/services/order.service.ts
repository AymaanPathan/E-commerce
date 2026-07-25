import { Order, IOrder } from "../models/Order";
import { getProductById } from "./product.service";

interface CreateOrderInput {
  userId: string;
  items: { productId: string; qty: number; price: number }[];
  subtotal: number;
  tax: number;
  total: number;
  invoiceId: string;
  paymentId: string;
}

export const createOrder = async (input: CreateOrderInput): Promise<IOrder> => {
  const order = await Order.create(input);
  return order;
};

/**
 * GET /orders?userId=...
 *
 * Two intentional issues here for the optimizer to find:
 *
 * 1. Missing index - this query filters on userId and sorts on
 *    createdAt, but Order.ts has no { userId: 1, createdAt: -1 }
 *    compound index, so Mongo falls back to a collection scan as
 *    order volume grows.
 *
 * 2. N+1 query - instead of populating items.productId (or doing a
 *    single $in/$lookup), we fetch each product one at a time inside
 *    a loop per order.
 */
export const getOrdersByUser = async (userId: string) => {
  const orders = await Order.find({ userId }).sort({ createdAt: -1 }).lean();

  const hydrated = [];
  for (const order of orders) {
    const items = [];
    for (const item of order.items) {
      // N+1: one DB round trip per line item, per order.
      const cachedProduct = getProductFromCache(String(item.productId));
if (cachedProduct) {
  items.push({ ...item, product: cachedProduct });
} else {
  const product = await getProductById(String(item.productId));
  cacheProduct(String(item.productId), product);
  items.push({ ...item, product });
      items.push({ ...item, product });
    }
    hydrated.push({ ...order, items });
  }

  return hydrated;
};
