"use client";

import React, { useEffect, useState } from "react";
import { formatINR } from "@/lib/utils";

interface ExpenseRecord {
  id: string;
  category: string;
  description: string;
  amount: number;
  expense_date: string;
}

interface SupplierRecord {
  id: string;
  name: string;
  phone: string;
  gstin: string | null;
}

interface SupplierPaymentRecord {
  id: string;
  invoice_number: string | null;
  amount: number;
  payment_date: string;
  suppliers?: { name: string } | null;
}

interface FinanceData {
  expenses: ExpenseRecord[];
  suppliers: SupplierRecord[];
  supplierPayments: SupplierPaymentRecord[];
}

export default function FinancePage() {
  const [data, setData] = useState<FinanceData>({ expenses: [], suppliers: [], supplierPayments: [] });
  const [expForm, setExpForm] = useState({ category: "Rent", description: "", amount: "" });
  const [supForm, setSupForm] = useState({ name: "", phone: "", gstin: "" });
  const [payForm, setPayForm] = useState({ supplier_id: "", invoice_number: "", amount: "" });

  const loadFinance = () => fetch("/api/admin/finance").then((r) => r.json()).then((d: FinanceData) => setData(d));
  useEffect(() => { loadFinance(); }, []);

  const addExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/finance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "expense", ...expForm }) });
    setExpForm({ category: "Rent", description: "", amount: "" }); loadFinance();
  };

  const addSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/finance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "supplier", ...supForm }) });
    setSupForm({ name: "", phone: "", gstin: "" }); loadFinance();
  };

  const addSupplierPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/finance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "supplier_payment", ...payForm }) });
    setPayForm({ supplier_id: "", invoice_number: "", amount: "" }); loadFinance();
  };

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-bold text-purple-deep">Expenses, Suppliers &amp; Cash Flow</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={addExpense} className="space-y-3 rounded-2xl border border-gold/25 bg-white p-5 shadow-card">
          <h3 className="font-serif text-xl font-bold text-purple-deep">Record Expense</h3>
          <select value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm">
            <option>Rent</option><option>Electricity</option><option>Salaries</option><option>Packaging</option><option>Transport</option><option>Misc</option>
          </select>
          <input required placeholder="Description" value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <input required type="number" placeholder="Amount (₹)" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <button type="submit" className="w-full rounded-full bg-purple-deep py-2.5 text-xs font-bold text-gold-light">Save Expense</button>
        </form>

        <form onSubmit={addSupplier} className="space-y-3 rounded-2xl border border-gold/25 bg-white p-5 shadow-card">
          <h3 className="font-serif text-xl font-bold text-purple-deep">Add Supplier</h3>
          <input required placeholder="Supplier Name" value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <input required placeholder="Phone" value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <input placeholder="GSTIN" value={supForm.gstin} onChange={(e) => setSupForm({ ...supForm, gstin: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <button type="submit" className="w-full rounded-full bg-purple-deep py-2.5 text-xs font-bold text-gold-light">Save Supplier</button>
        </form>

        <form onSubmit={addSupplierPayment} className="space-y-3 rounded-2xl border border-gold/25 bg-white p-5 shadow-card">
          <h3 className="font-serif text-xl font-bold text-purple-deep">Record Supplier Payment</h3>
          <select required value={payForm.supplier_id} onChange={(e) => setPayForm({ ...payForm, supplier_id: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm">
            <option value="">Select Supplier</option>
            {data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input placeholder="Invoice #" value={payForm.invoice_number} onChange={(e) => setPayForm({ ...payForm, invoice_number: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <input required type="number" placeholder="Paid Amount (₹)" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <button type="submit" className="w-full rounded-full bg-gold py-2.5 text-xs font-bold text-purple-plum">Record Payment</button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5 shadow-card">
          <h3 className="mb-3 font-serif text-xl font-bold text-purple-deep">Recent Expenses</h3>
          <div className="divide-y text-sm">
            {data.expenses.map((e) => (
              <div key={e.id} className="flex justify-between py-2">
                <div><span className="font-semibold">{e.category}</span> — {e.description}<p className="text-xs text-slate-400">{e.expense_date}</p></div>
                <span className="font-bold text-red-600">-{formatINR(Number(e.amount))}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border bg-white p-5 shadow-card">
          <h3 className="mb-3 font-serif text-xl font-bold text-purple-deep">Supplier Payments</h3>
          <div className="divide-y text-sm">
            {data.supplierPayments.map((p) => (
              <div key={p.id} className="flex justify-between py-2">
                <div><span className="font-semibold">{p.suppliers?.name}</span> ({p.invoice_number || "No Inv"})<p className="text-xs text-slate-400">{p.payment_date}</p></div>
                <span className="font-bold text-purple-deep">{formatINR(Number(p.amount))}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
