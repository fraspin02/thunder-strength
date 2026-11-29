"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/data/products";

export type CartLine = { product: Product; qty: number };

type ShopCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (p: Product) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
};

const Ctx = createContext<ShopCtx | null>(null);

export function useShop() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShop fuori da ShopProvider");
  return ctx;
}

// TODO: collegare a Shopify Storefront API / Medusa (carrello lato server)
export default function ShopProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const add = useCallback((product: Product) => {
    setLines((prev) => {
      const found = prev.find((l) => l.product.id === product.id);
      if (found) return prev.map((l) => (l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { product, qty: 1 }];
    });
    setCartOpen(true);
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.product.id !== id) : prev.map((l) => (l.product.id === id ? { ...l, qty } : l)),
    );
  }, []);

  const remove = useCallback((id: string) => setLines((prev) => prev.filter((l) => l.product.id !== id)), []);

  const value = useMemo<ShopCtx>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const subtotal = lines.reduce((s, l) => s + (l.product.price ?? 0) * l.qty, 0);
    return { lines, count, subtotal, add, setQty, remove, cartOpen, setCartOpen, searchOpen, setSearchOpen };
  }, [lines, add, setQty, remove, cartOpen, searchOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
