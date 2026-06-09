import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

import { Toaster } from "@/components/ui/toaster";
import { ClerkProvider } from "@clerk/nextjs";
import AppHeader from "@/components/app/app-header";
import AppSidebar from "@/components/app/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevConnect",
  description: "Discover • Build • Collaborate",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${outfit.variable} font-sans h-full antialiased dark`}
    >
      <body className="h-full bg-background text-foreground">
        <ThemeProvider defaultTheme="dark">
          <ClerkProvider>
            <div className="flex min-h-screen">
              <AppSidebar />
              <div className="flex flex-1 flex-col lg:pl-64">
                <AppHeader />
                <main className="flex-1 overflow-y-auto">
                  {children}
                </main>
              </div>
            </div>
            <Toaster />
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
