import { Request, Response } from "express";
import { processPayment } from "../services/payment.service";

/**
 * POST /payment
 * Standalone payment endpoint - lets you trigger a payment without
 * going through the whole checkout flow (useful for retries, or for
 * generating extra realistic traffic in the demo).
 */
export const pay = async (req: Request, res: Response) => {
  try {
    const { userId, amount, method } = req.body as {
      userId: string;
      amount: number;
      method?: string;
    };

    if (!userId || !amount) {
      return res.status(400).json({ error: "userId and amount are required" });
    }

    const payment = await processPayment(userId, amount, method);
    return res.status(201).json({ message: "Payment processed", payment });
  } catch (err) {
    console.error("[payment] failed", err);
    return res.status(500).json({ error: "Payment failed" });
  }
};
