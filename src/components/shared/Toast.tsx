import { create } from "zustand";

type ToastType = "success" | "error" | "info";
interface Toast { id: number; message: string; type: ToastType; }

let nextId = 0;

interface ToastState {
  toasts: Toast[];
  addToast: (message: string, type: ToastType) => void;
  removeToast: (id: number) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (message, type) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function addToast(message: string, type: ToastType = "info") {
  useToastStore.getState().addToast(message, type);
}

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-12 right-4 z-[200] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div key={toast.id}
          className={`px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium cursor-pointer glass-strong border border-[var(--color-border)] backdrop-blur-xl transition-all animate-in slide-in-from-right ${
            toast.type === "success" ? "text-green-600" : toast.type === "error" ? "text-red-500" : "text-[var(--color-text-primary)]"
          }`}
          onClick={() => removeToast(toast.id)}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}
