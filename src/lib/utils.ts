// src/lib/utils.ts
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount || 0);
}

export function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function calculateGstBreakdown(inclusiveAmount: number, gstRate: number) {
  const taxable = inclusiveAmount / (1 + gstRate / 100);
  const totalGst = inclusiveAmount - taxable;
  const cgst = Number((totalGst / 2).toFixed(2));
  const sgst = Number((totalGst - cgst).toFixed(2));
  return { taxable: Number(taxable.toFixed(2)), cgst, sgst, totalGst: Number(totalGst.toFixed(2)) };
}