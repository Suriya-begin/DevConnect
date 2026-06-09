"use client";

import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";

export default function AuthControls() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />;
  }

  if (isSignedIn) {
    return <UserButton />;
  }

  return (
    <SignInButton mode="modal">
      <button className="relative overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-indigo-500 bg-[length:200%_auto] px-6 py-2.5 text-sm font-bold text-white shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] animate-[shimmer_3s_linear_infinite]">
        <span className="relative z-10 drop-shadow-md">Sign In</span>
      </button>
    </SignInButton>
  );
}

