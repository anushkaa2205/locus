import { useSyncExternalStore } from 'react';

// Tiny global toast queue for "clear feedback for user actions".
let items = [];
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export function toast(text, { tone = 'ok', action } = {}) {
  const id = Math.random().toString(36).slice(2);
  items = [...items.slice(-2), { id, text, tone, action }];
  emit();
  setTimeout(() => dismiss(id), action ? 6000 : 3200);
}
export function dismiss(id) {
  items = items.filter((t) => t.id !== id);
  emit();
}
export const useToasts = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => items);
