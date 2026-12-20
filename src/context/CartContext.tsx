"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartItem } from "@/types/database";

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: CartItem) => void;
  updateQty: (productId: string, variantId: string | null | undefined, qty: number) => void;
  removeItem: (productId: string, variantId?: string | null) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const STORAGE_KEY = "sfs_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const addItem = (newItem: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === newItem.productId && (i.variantId || null) === (newItem.variantId || null)
      );
      if (idx > -1) {
        const updated = [...prev];
        const nextQty = Math.min(updated[idx].maxStock, updated[idx].quantity + newItem.quantity);
        updated[idx] = { ...updated[idx], quantity: nextQty };
        return updated;
      }
      return [...prev, { ...newItem, quantity: Math.min(newItem.maxStock, newItem.quantity) }];
    });
    setIsOpen(true);
  };

  const updateQty = (productId: string, variantId: string | null | undefined, qty: number) => {
    if (qty <= 0) {
      removeItem(productId, variantId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && (i.variantId || null) === (variantId || null)
          ? { ...i, quantity: Math.min(i.maxStock, qty) }
          : i
      )
    );
  };

  const removeItem = (productId: string, variantId?: string | null) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && (i.variantId || null) === (variantId || null)))
    );
  };

  const clearCart = () => setItems([]);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, isOpen, setIsOpen, addItem, updateQty, removeItem, clearCart, totalItems, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
