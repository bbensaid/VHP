"use client";

import React, { createContext, useContext } from "react";
import { BRAND_CONFIG, ADMIN_EMAIL, type Brand, type BrandConfig } from "@/lib/brand";

// Brand is resolved on the server (from the request Host header) and passed in
// as a prop. The provider exposes both the raw brand and its resolved config so
// client components can branch on logo wordmark / advisory visibility without
// re-reading the host.

interface BrandContextValue {
  brand: Brand;
  config: BrandConfig;
  /** contact@<domain the visitor is on> (lib/brand.ts contactEmailFor) */
  contactEmail: string;
}

const BrandContext = createContext<BrandContextValue | null>(null);

export function BrandProvider({
  brand,
  config,
  contactEmail,
  children,
}: {
  brand: Brand;
  /** configForHost(host): brand identity plus the edition's rules */
  config: BrandConfig;
  contactEmail: string;
  children: React.ReactNode;
}) {
  const value: BrandContextValue = { brand, config, contactEmail };
  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrand(): BrandContextValue {
  const ctx = useContext(BrandContext);
  if (!ctx) {
    // Safe fallback for any component rendered outside the provider (e.g. the
    // beta gate, error pages). Never show anything commercial by accident.
    return { brand: "solutions", config: { ...BRAND_CONFIG.solutions, showAdvisory: false, learning: true }, contactEmail: ADMIN_EMAIL };
  }
  return ctx;
}
