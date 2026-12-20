// src/lib/whatsapp.ts
import { CartItem } from "@/types/database";
import { formatINR } from "./utils";

const WA_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210";

export function getWhatsAppSupportUrl(customText?: string): string {
  const msg = customText || "Hello Sudharsan Fancy Store! I would like assistance with a product/order.";
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

export function getProductWhatsAppUrl(productName: string, sku: string, price: number): string {
  const msg = `Hello Sudharsan Fancy Store!\nI am interested in:\n*${productName}*\nSKU: ${sku}\nPrice: ${formatINR(price)}\nIs this available for immediate order?`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

export function getCartWhatsAppOrderUrl(items: CartItem[], total: number): string {
  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name}${item.variantName ? ` (${item.variantName})` : ""} x${item.quantity} = ${formatINR(item.price * item.quantity)}`
  );
  const msg = `*New WhatsApp Order - Sudharsan Fancy Store*\n\n${lines.join("\n")}\n\n*Estimated Total:* ${formatINR(total)}\n\nPlease confirm availability and delivery details.`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}