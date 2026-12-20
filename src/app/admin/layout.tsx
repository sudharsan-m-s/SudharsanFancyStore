"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Boxes, ScanBarcode, ShoppingCart, Landmark, BarChart3, Store, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/pos", label: "POS Billing", icon: ScanBarcode },
  { href: "/admin/inventory", label: "Inventory (2k+)", icon: Boxes },
  { href: "/admin/orders", label: "Online Orders", icon: ShoppingCart },
  { href: "/admin/finance", label: "Finance & Suppliers", icon: Landmark },
  { href: "/admin/reports", label: "GST & Reports", icon: BarChart3 },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-ivory-100">
      <aside className="no-print hidden w-64 flex-col justify-between bg-purple-plum text-ivory-100 lg:flex">
        <div>
          <div className="border-b border-white/10 p-6">
            <h2 className="font-serif text-2xl font-bold text-gold-light">SUDHARSAN</h2>
            <p className="text-[10px] tracking-[0.25em] text-ivory-300 uppercase">Store Command Center</p>
          </div>
          <nav className="space-y-1 p-4">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${active ? "bg-gold font-bold text-purple-plum" : "text-ivory-200 hover:bg-white/10"}`}>
                  <item.icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/10 p-4">
          <Link href="/" className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-gold-light hover:bg-white/10">
            <Store size={16} /> View Live Storefront
          </Link>
          <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-red-300 hover:bg-white/10">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 overflow-x-hidden">
        <div className="no-print flex items-center justify-between border-b border-gold/20 bg-white px-4 py-3 lg:hidden">
          <span className="font-serif text-lg font-bold text-purple-deep">SFS Admin</span>
          <div className="flex gap-2 overflow-x-auto text-xs font-semibold">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-lg bg-purple-soft px-2.5 py-1 text-purple-deep">{item.label.split(" ")[0]}</Link>
            ))}
          </div>
        </div>
        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
