import { writable } from "svelte/store";

export interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
  duration?: number;
}

export const toastStore = writable<Toast[]>([]);

export function showToast(toast: Omit<Toast, "id">) {
  const id = crypto.randomUUID();
  toastStore.update((toasts) => [...toasts, { ...toast, id }]);
  setTimeout(() => {
    toastStore.update((toasts) => toasts.filter((t) => t.id !== id));
  }, toast.duration ?? 4000);
}

export function dismissToast(id: string) {
  toastStore.update((toasts) => toasts.filter((t) => t.id !== id));
}