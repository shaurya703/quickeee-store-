import { create } from "zustand";

export interface Toast {
  id: number;
  message: string;
  tone?: "default" | "success" | "error";
  action?: { label: string; onClick: () => void };
}

interface ToastState {
  toasts: Toast[];
  show: (toast: Omit<Toast, "id">, durationMs?: number) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  show: (toast, durationMs = 4000) => {
    const id = nextId++;
    // Keep at most two on screen.
    set((s) => ({ toasts: [...s.toasts.slice(-1), { ...toast, id }] }));
    setTimeout(() => get().dismiss(id), durationMs);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (
  message: string,
  options: Omit<Toast, "id" | "message"> = {},
  durationMs?: number,
) => useToastStore.getState().show({ message, ...options }, durationMs);
