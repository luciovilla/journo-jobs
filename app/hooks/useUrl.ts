"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
};

const currentUrl = () => window.location.pathname + window.location.search;

/** Call after the address changes by anything other than Back or Forward. */
export const notifyUrlChange = () => {
  for (const listener of listeners) listener();
};

export const setUrl = (url: string, mode: "push" | "replace") => {
  if (url === currentUrl()) return;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  notifyUrlChange();
};

/**
 * The address as state. The server only knows the path, so pages stay static
 * and their jobs are in the HTML.
 */
export const useUrl = (serverPath: string) => {
  const url = useSyncExternalStore(subscribe, currentUrl, () => serverPath);
  const [path, query = ""] = url.split("?");
  return { path, query };
};
