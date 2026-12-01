"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const browserReady = () => true;
const serverReady = () => false;
const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function LocalDateTime({ value, dateOnly = false }: { value: string; dateOnly?: boolean }) {
  const local = useSyncExternalStore(subscribe, browserReady, serverReady);
  const text = local
    ? (dateOnly ? date : dateTime).format(new Date(value))
    : value.replace("T", " ").slice(0, 16) + " UTC";
  return <time dateTime={value}>{text}</time>;
}

export function LocalTimeZone() {
  const local = useSyncExternalStore(subscribe, browserReady, serverReady);
  return local ? dateTime.resolvedOptions().timeZone : "UTC";
}
