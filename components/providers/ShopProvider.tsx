"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/data/products";

/** option = scelta del cliente (es. colori della Limited Edition), parte della chiave della riga */
export type CartLine = { key: string; product: Product; qty: number; option?: string };

type ShopCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (p: Product, option?: string) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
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

  const add = useCallback((product: Product, option?: string) => {
    const key = option ? `${product.id}|${option}` : product.id;
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { key, product, qty: 1, option }];
    });
    setCartOpen(true);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))));
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);

  const value = useMemo<ShopCtx>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const subtotal = lines.reduce((s, l) => s + (l.product.price ?? 0) * l.qty, 0);
    return { lines, count, subtotal, add, setQty, remove, cartOpen, setCartOpen, searchOpen, setSearchOpen };
  }, [lines, add, setQty, remove, cartOpen, searchOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
