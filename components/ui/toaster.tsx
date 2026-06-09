"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "bg-white/90 border border-black/10 shadow-[0_24px_80px_rgba(15,23,42,0.18)] backdrop-blur-xl",
          title: "text-slate-900 font-semibold",
          description: "text-slate-600",
          actionButton:
            "bg-gradient-to-br from-indigo-600 to-fuchsia-500 text-white",
          cancelButton: "bg-white/70 text-slate-900",
        },
      }}
    />
  );
}

