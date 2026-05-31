import { ExtensionSync } from "@/components/ExtensionSync";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { fontBody, fontDisplay } from "@/lib/fonts";
import { SITE } from "@/lib/site";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Inbox Lenz — AI email thread summaries",
    template: "%s | Inbox Lenz",
  },
  description: SITE.tagline,
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${fontDisplay.variable} ${fontBody.variable}`}
        suppressHydrationWarning
      >
        <body className="bg-page flex min-h-screen flex-col">
          <ThemeProvider>
            <ExtensionSync />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toaster position="bottom-right" richColors />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
