import { Request, Response } from "express";
import { getOrdersByUser } from "../services/order.service";

/**
 * GET /orders?userId=...
 * Returns order history for a user. See order.service.ts for the
 * intentional missing-index + N+1 issues behind this endpoint.
 */
export const listOrders = async (req: Request, res: Response) => {
  try {
    const { userId } = req.query as { userId?: string };
    if (!userId) {
      return res.status(400).json({ error: "userId query param is required" });
    }

    const orders = await getOrdersByUser(userId);
    return res.status(200).json({ orders });
  } catch (err) {
    console.error("[orders] failed", err);
    return res.status(500).json({ error: "Failed to fetch orders" });
  }
};
