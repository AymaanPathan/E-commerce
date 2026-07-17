import { Payment, IPayment } from "../models/Payment";

/**
 * Simulates a call to an external payment gateway (Stripe/Razorpay/
 * etc). The fixed latency stands in for the real network round trip
 * to a third party - this one genuinely has to happen after the
 * order total is known, so it can't be parallelized away like the
 * user/product/inventory fetches can.
 */
export const processPayment = async (
  userId: string,
  amount: number,
  method = "CARD"
): Promise<IPayment> => {
  await new Promise((resolve) => setTimeout(resolve, 80));
  const payment = await Payment.create({ userId, amount, status: "SUCCESS", method });
  return payment;
};
