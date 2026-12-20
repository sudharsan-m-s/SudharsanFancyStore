import React from "react";
import Link from "next/link";
import { MapPin, Phone, Clock, MessageCircle } from "lucide-react";
import { getWhatsAppSupportUrl } from "@/lib/whatsapp";

export default function Footer() {
  return (
    <footer className="border-t border-gold/30 bg-purple-plum text-ivory-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div>
          <h3 className="font-serif text-2xl font-bold text-gold-light">SUDHARSAN</h3>
          <p className="text-xs tracking-[0.25em] text-ivory-300 uppercase">Fancy Store</p>
          <p className="mt-4 text-sm leading-relaxed text-ivory-200/80">
            Your trusted destination for heritage fancy accessories, authentic beauty essentials,
            antique decor, school stationery, and celebratory gifts.
          </p>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-gold-light">Shop Categories</h4>
          <ul className="mt-3 space-y-2 text-sm text-ivory-200/80">
            <li><Link href="/shop?category=fancy-accessories" className="hover:text-gold-light">Fancy Accessories</Link></li>
            <li><Link href="/shop?category=cosmetics-beauty" className="hover:text-gold-light">Cosmetics &amp; Beauty</Link></li>
            <li><Link href="/shop?category=antiques-decor" className="hover:text-gold-light">Antiques &amp; Brassware</Link></li>
            <li><Link href="/shop?category=stationery-school" className="hover:text-gold-light">Stationery &amp; School</Link></li>
            <li><Link href="/shop?category=gifts-curios" className="hover:text-gold-light">Gifts &amp; Hampers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-gold-light">Customer Care</h4>
          <ul className="mt-3 space-y-2 text-sm text-ivory-200/80">
            <li><Link href="/orders" className="hover:text-gold-light">Track Your Order</Link></li>
            <li><Link href="/wishlist" className="hover:text-gold-light">Saved Wishlist</Link></li>
            <li><Link href="/account" className="hover:text-gold-light">My Account</Link></li>
            <li><Link href="/login" className="hover:text-gold-light">Customer / Staff Login</Link></li>
            <li>
              <a href={getWhatsAppSupportUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-emerald-300 hover:underline">
                <MessageCircle size={14} /> WhatsApp Concierge
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-gold-light">Visit Our Store</h4>
          <div className="mt-3 space-y-2.5 text-sm text-ivory-200/80">
            <p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-gold" /> 42 Bazaar Street, Heritage Market, Tamil Nadu</p>
            <p className="flex items-center gap-2"><Phone size={16} className="shrink-0 text-gold" /> +91 98765 43210</p>
            <p className="flex items-center gap-2"><Clock size={16} className="shrink-0 text-gold" /> Mon - Sun: 9:30 AM - 9:30 PM</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-ivory-300/70">
        © {new Date().getFullYear()} Sudharsan Fancy Store. All rights reserved. GST Compliant Retail Platform.
      </div>
    </footer>
  );
}
