"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, LogOut, Package, Heart, ShieldCheck, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/utils";

interface AccountOrderSummary {
  id: string;
  order_number: string;
  created_at: string;
  total_amount: number;
  order_status: string;
}

export default function AccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [role, setRole] = useState("customer");
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState({ line1: "", city: "", pincode: "" });
  const [orders, setOrders] = useState<AccountOrderSummary[]>([]);

  useEffect(() => {
    let active = true;
    const loadAccount = async () => {
      const supabase = createClient();
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user ?? (await supabase.auth.getUser()).data.user;

        if (!user) {
          router.replace("/login?redirect=/account");
          return;
        }
        if (!active) return;

        setUserId(user.id);
        setEmail(user.email || "");

        const [{ data: profile }, { data: recentOrders }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase
            .from("orders")
            .select("id, order_number, created_at, total_amount, order_status")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(5),
        ]);

        if (!active) return;

        if (profile) {
          setRole(profile.role || "customer");
          setFullName(profile.full_name || "");
          setPhone(profile.phone || "");
          setAddress({
            line1: profile.default_address?.line1 || "",
            city: profile.default_address?.city || "",
            pincode: profile.default_address?.pincode || "",
          });
        }
        setOrders((recentOrders || []) as AccountOrderSummary[]);
      } catch (err: unknown) {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : "Could not load account details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAccount();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setMsg("");
    setErrorMsg("");

    const supabase = createClient();
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      email,
      full_name: fullName,
      phone,
      default_address: address,
      updated_at: new Date().toISOString(),
    });

    setSaving(false);
    if (error) setErrorMsg(error.message);
    else setMsg("Profile & default delivery address updated.");
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-6 py-12">
        <div className="h-16 animate-pulse rounded-2xl bg-ivory-200" />
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl bg-ivory-200" />
          <div className="h-80 animate-pulse rounded-2xl bg-ivory-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/25 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-deep text-gold-light"><User size={22} /></div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-purple-deep">{fullName || "My Account"}</h1>
            <p className="text-xs text-slate-500">{email} • Role: <span className="font-semibold uppercase">{role}</span></p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {["admin", "staff"].includes(role) && (
            <Link href="/admin" className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-bold text-purple-plum"><ShieldCheck size={15} /> Admin Dashboard</Link>
          )}
          <Link href="/wishlist" className="flex items-center gap-1.5 rounded-full border border-purple-deep/20 bg-white px-4 py-2 text-xs font-semibold text-purple-deep"><Heart size={15} /> Wishlist</Link>
          <button onClick={handleSignOut} className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700"><LogOut size={15} /> Sign Out</button>
        </div>
      </div>

      {errorMsg && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">{errorMsg}</div>}

      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleSaveProfile} className="space-y-4 rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
          <h2 className="font-serif text-2xl font-bold text-purple-deep">Profile &amp; Delivery Address</h2>
          {msg && <p className="rounded-xl bg-purple-soft p-3 text-xs font-semibold text-purple-deep">{msg}</p>}
          <input required placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
          <input placeholder="Mobile / WhatsApp Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
          <input placeholder="Street / House Address" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
            <input placeholder="Pincode" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
          <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-deep py-3 text-sm font-bold text-gold-light hover:bg-purple-royal">
            <Save size={16} /> {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <div className="space-y-4 rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-purple-deep">Recent Orders</h2>
            <Link href="/orders" className="text-xs font-semibold text-purple-royal hover:underline">Track All →</Link>
          </div>
          {orders.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500"><Package className="mx-auto mb-2 text-slate-400" size={28} />You have not placed any orders yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-bold text-purple-deep">{o.order_number}</p>
                    <p className="text-xs text-slate-500">{new Date(o.created_at).toLocaleDateString("en-IN")}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatINR(Number(o.total_amount))}</p>
                    <span className="rounded-full bg-purple-soft px-2 py-0.5 text-[10px] font-bold uppercase text-purple-deep">{o.order_status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
