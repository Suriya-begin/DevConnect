import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border border-black/10 bg-white/60 px-2.5 py-1 text-xs font-semibold text-slate-700",
  {
    variants: {
      variant: {
        default: "",
        success: "text-emerald-700",
        warning: "text-amber-700",
        info: "text-indigo-700",
        danger: "text-rose-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}

