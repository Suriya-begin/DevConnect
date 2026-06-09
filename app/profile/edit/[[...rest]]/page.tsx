import { UserProfile } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ProfileEditPage() {
  return (
    <div className="mx-auto max-w-5xl p-6 lg:p-10 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/profile" className="dc-btn-ghost bg-muted/50 h-10 w-10 p-0 flex items-center justify-center">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Account Settings</h1>
      </div>
      
      <div className="flex justify-center items-start pt-6">
        <UserProfile 
          path="/profile/edit"
          appearance={{
            elements: {
              card: "shadow-none border border-border rounded-[2rem]",
              navbar: "hidden lg:flex",
              headerTitle: "text-xl font-bold",
              headerSubtitle: "text-sm text-muted-foreground",
            }
          }}
        />
      </div>
    </div>
  );
}
