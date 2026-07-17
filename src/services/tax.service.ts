/**
 * Simulates calling an external tax-calculation provider (e.g. a
 * GST/VAT service). A small fixed latency stands in for the real
 * network hop - in production this would be an outbound HTTPS call.
 * It's independent of user/product/inventory data, so it does not
 * need to run after those lookups - it's a candidate to run in
 * parallel with them.
 */
export const calculateTax = async (subtotal: number, taxRate = 0.18): Promise<number> => {
  await new Promise((resolve) => setTimeout(resolve, 40));
  return Math.round(subtotal * taxRate * 100) / 100;
};
