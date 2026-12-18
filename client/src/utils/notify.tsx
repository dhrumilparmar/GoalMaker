import React from "react";
import toast, { Toaster, type Toast } from "react-hot-toast";

export type ToastVariant = "success" | "error" | "warning" | "info";

const VARIANT_META: Record<ToastVariant, { icon: string; duration: number; role: "status" | "alert"; live: "polite" | "assertive" }> = {
  success: { icon: "✓", duration: 3000, role: "status", live: "polite" },
  error: { icon: "!", duration: 5000, role: "alert", live: "assertive" },
  warning: { icon: "▲", duration: 4000, role: "alert", live: "assertive" },
  info: { icon: "i", duration: 3000, role: "status", live: "polite" },
};

function show(variant: ToastVariant, message: string): string {
  const meta = VARIANT_META[variant];
  return toast.custom(
    (t: Toast) => (
      <div
        className={`rht-toast rht-${variant} ${t.visible ? "rht-enter" : "rht-leave"}`}
        role={meta.role}
        aria-live={meta.live}
      >
        <span className="rht-icon" aria-hidden="true">
          {meta.icon}
        </span>
        <span className="rht-message">{message}</span>
        <button
          type="button"
          className="rht-dismiss"
          onClick={() => toast.dismiss(t.id)}
          aria-label="Dismiss notification"
        >
          ×
        </button>
      </div>
    ),
    { duration: meta.duration }
  );
}

export const notify = {
  success: (message: string) => show("success", message),
  error: (message: string) => show("error", message),
  warning: (message: string) => show("warning", message),
  info: (message: string) => show("info", message),
  fromError: (err: unknown, fallback: string) =>
    show("error", err instanceof Error && err.message ? err.message : fallback),
  dismiss: (id?: string) => toast.dismiss(id),
};

export const AppToaster: React.FC = () => (
  <Toaster
    position="top-right"
    gutter={10}
    containerStyle={{ top: 16, right: 16, zIndex: 100 }}
  />
);
