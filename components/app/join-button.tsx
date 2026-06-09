"use client";

import { SignInButton } from "@clerk/nextjs";

/** Used in server components (like the homepage) that can't call Clerk hooks directly. */
export function JoinButton({ className }: { className?: string }) {
  return (
    <SignInButton mode="modal">
      <button className={className ?? "dc-btn-ghost bg-white/5 border-white/10 text-white hover:bg-white/10 px-8 py-3 text-base"}>
        Join the Network
      </button>
    </SignInButton>
  );
}
