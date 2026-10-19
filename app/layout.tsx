import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/providers/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

import QueryProvider from "@/components/providers/query-provider";
import { PwaProvider } from "@/components/providers/pwa-provider";

export const metadata: Metadata = {
  title: "Zahid Admission Care",
  description: "University admission coaching in Rangpur for SSC and HSC students.",
  metadataBase: new URL("https://www.zahidadmission-care.com"),
  icons: {
    icon: [{ url: '/favicon.ico?v=20261019', sizes: '16x16 32x32 48x48' }],
    apple: [{ url: '/apple-touch-icon.png?v=20261019', sizes: '180x180' }],
  },
  appleWebApp: {
    capable: true,
    title: "Zahid Admission Care",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${notoBengali.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <QueryProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <PwaProvider>
              {children}
              <Toaster />
            </PwaProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
