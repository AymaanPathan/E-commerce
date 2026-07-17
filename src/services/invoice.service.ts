import { Invoice, IInvoice } from "../models/Invoice";

export const generateInvoice = async (
  userId: string,
  subtotal: number,
  tax: number,
  total: number
): Promise<IInvoice> => {
  const invoice = await Invoice.create({ userId, subtotal, tax, total });
  return invoice;
};
