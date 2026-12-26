"use client";

import { useSyncExternalStore } from "react";

const MINUTE_MS = 60_000;

const noChanges = () => () => {};
const thisMinute = () => Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS;

/**
 * The time, to the minute. Pages are built ahead, so the first render uses the
 * time of the last check to match the HTML.
 */
export const useNow = (serverTime: number) =>
  useSyncExternalStore(noChanges, thisMinute, () => serverTime);
