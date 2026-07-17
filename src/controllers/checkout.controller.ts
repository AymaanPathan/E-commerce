import { Request, Response } from "express";
import { getUserById } from "../services/user.service";
import { getProductById } from "../services/product.service";
import { checkInventory } from "../services/inventory.service";
import { calculateTax } from "../services/tax.service";
import { generateInvoice } from "../services/invoice.service";
import { processPayment } from "../services/payment.service";
import { createOrder } from "../services/order.service";

/**
 * POST /checkout
 *
 * This is the deliberately inefficient endpoint the demo is built
 * around. Nothing here is a fake setTimeout - every millisecond is a
 * real, avoidable cost:
 *
 *   1. Sequential awaits    - user, each product, each inventory
 *                             check, and tax all run one after
 *                             another even though most of them don't
 *                             depend on each other.
 *   2. N+1 product fetch    - one getProductById() call per cart
 *                             item instead of a single $in query.
 *   3. N+1 inventory check  - same pattern against the inventory
 *                             collection.
 *   4. No caching           - user + product lookups hit Mongo on
 *                             every request even though this data
 *                             changes rarely.
 *
 * Expected fix (for the "after" version of this demo):
 *   - Promise.all() the user fetch, batched product fetch, batched
 *     inventory check, and tax calculation together.
 *   - Replace the product/inventory loops with getProductsByIds() /
 *     checkInventoryBatch().
 *   - Add a Redis cache in front of getUserById / getProductById.
 *   - Payment must still run after tax/total is known, and order
 *     creation must still run after payment succeeds - those two
 *     stay sequential on purpose.
 */
export const checkout = async (req: Request, res: Response) => {
  try {
    const { userId, cart } = req.body as {
      userId: string;
      cart: { productId: string; qty: number }[];
    };

    if (!userId || !cart || cart.length === 0) {
      return res.status(400).json({ error: "userId and a non-empty cart are required" });
    }

    // 1) Fetch user - sequential, no cache.
    const user = await getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // 2) Fetch each product ONE AT A TIME - N+1, no cache.
    const items: { productId: string; qty: number; price: number }[] = [];
    for (const cartItem of cart) {
      const product = await getProductById(cartItem.productId);
      if (!product) {
        return res.status(404).json({ error: `Product ${cartItem.productId} not found` });
      }
      items.push({ productId: cartItem.productId, qty: cartItem.qty, price: product.price });
    }

    // 3) Check inventory ONE AT A TIME - N+1.
    for (const cartItem of cart) {
      const inStock = await checkInventory(cartItem.productId, cartItem.qty);
      if (!inStock) {
        return res.status(409).json({ error: `Product ${cartItem.productId} is out of stock` });
      }
    }

    // 4) Calculate subtotal, then tax - tax call is sequential even
    //    though it doesn't depend on user/product/inventory results.
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const tax = await calculateTax(subtotal);
    const total = subtotal + tax;

    // 5) Generate invoice.
    const invoice = await generateInvoice(userId, subtotal, tax, total);

    // 6) Process payment - genuinely must happen after total is known.
    const payment = await processPayment(userId, total);

    // 7) Save order - genuinely must happen after payment succeeds.
    const order = await createOrder({
      userId,
      items,
      subtotal,
      tax,
      total,
      invoiceId: String(invoice._id),
      paymentId: String(payment._id),
    });

    return res.status(201).json({
      message: "Order placed successfully",
      order,
      invoice,
      payment,
    });
  } catch (err) {
    console.error("[checkout] failed", err);
    return res.status(500).json({ error: "Checkout failed" });
  }
};
