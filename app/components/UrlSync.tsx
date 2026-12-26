"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

import { notifyUrlChange } from "@/hooks/useUrl";

const Sync = () => {
  const path = usePathname();
  const query = useSearchParams().toString();

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the router changes the address
  useEffect(() => notifyUrlChange(), [path, query]);

  return null;
};

/** Keeps the filters right when a Next.js link, such as "Jobs", changes the URL. */
export const UrlSync = () => (
  <Suspense fallback={null}>
    <Sync />
  </Suspense>
);
