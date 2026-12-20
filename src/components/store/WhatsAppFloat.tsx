"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { getWhatsAppSupportUrl } from "@/lib/whatsapp";

export default function WhatsAppFloat() {
  return (
    <a
      href={getWhatsAppSupportUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-emerald-700"
    >
      <MessageCircle size={20} />
      <span className="hidden sm:inline">WhatsApp Order</span>
    </a>
  );
}
