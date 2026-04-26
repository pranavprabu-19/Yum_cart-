import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import { cn } from "@/lib/utils";
import GlobalLayoutWrapper from "@/components/global-layout-wrapper";
import { Providers } from "@/components/main-provider";
import { ThemeProvider } from "@/components/theme-provider";
import AiChatbot from "@/components/ai-chatbot";
import FcmTokenComp from "@/components/fcm-token-comp";

const outfit = Outfit({ subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = {
  title: "YumCart - Premium Food Delivery",
  description: "Order food from the best restaurants near you.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "YumCart",
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.json",
};

// Refresh v6
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(outfit.className, "bg-background text-foreground antialiased selection:bg-orange-500/30")} suppressHydrationWarning>
        <ThemeProvider>
          <Providers>
            <FcmTokenComp />
            <GlobalLayoutWrapper
              navbar={<Navbar />}
              mobileNav={<MobileBottomNav />}
            >
              {children}
            </GlobalLayoutWrapper>
            <AiChatbot />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
