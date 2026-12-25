import type { Metadata, Viewport } from "next";
import { Bebas_Neue, IBM_Plex_Mono, Noto_Sans_HK } from "next/font/google";
import { routing } from "@/i18n/routing";
import { headers } from "next/headers";
import { isValidLocale } from "@/i18n/enabled-locales";
import Script from "next/script";
import "./globals.css";
import { cn } from "@/lib/utils";
import { UatBadge } from "@/components/uat/UatBadge";
import { MaintenanceBadge } from "@/components/uat/MaintenanceBadge";
import { GoogleTag } from "@/components/analytics/google-tag";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
  display: "swap",
});

// Admin body face — the prototype (space8-admin.html) uses Noto Sans HK.
const notoSansHK = Noto_Sans_HK({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-hk",
  display: "swap",
});

// Admin mono — route chips and booking codes (the prototype's --f-mono).
const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://space8.com.hk"),
  title: "SPACE8 · 香港自助中式桌球 06:00-24:00",
  description:
    "香港自助中式桌球會所。即時預訂，多種電子支付，掃碼入場。專業球枱，私人空間，每日 06:00 至 24:00 營業。",
  verification: {
    google: "t5MhRgSpnnNRfckNMeR0y2ycI_HGgay1IalMFu4sUDI",
  },
  keywords: [
    "中式桌球",
    "桌球會",
    "香港桌球",
    "自助桌球",
    "snooker hong kong",
    "SPACE8",
  ],
  openGraph: {
    title: "SPACE8 · 屬於你的空間",
    description: "香港自助中式桌球會所。即時預訂，每日 06:00 至 24:00 營業。",
    url: "https://space8.com.hk",
    siteName: "SPACE8",
    images: [
      {
        url: "/images/og-image-中八桌球-香港新蒲崗.png",
        width: 1200,
        height: 630,
        alt: "SPACE8",
      },
    ],
    locale: "zh_HK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SPACE8",
    description: "香港新蒲崗自助中式桌球會所",
    images: ["/images/og-image-中八桌球-香港新蒲崗.png"],
  },
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "48x48" },
      { url: "/favicon/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon/web-app-manifest-192x192.png", sizes: "192x192" },
    ],
    apple: "/favicon/apple-touch-icon.png",
    shortcut: "/favicon/favicon.ico",
  },
  manifest: "/favicon/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // next-intl middleware forwards the resolved route locale as a request header.
  // Non-localized routes have no locale header and retain the default.
  const requestedLocale = (await headers()).get('x-next-intl-locale');
  const locale = requestedLocale && isValidLocale(requestedLocale)
    ? requestedLocale : routing.defaultLocale;

  return (
    <html
      lang={locale}
      className={cn(
        "no-js",
        bebasNeue.variable,
        notoSansHK.variable,
        ibmPlexMono.variable,
        "font-sans",
      )}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-black text-white antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <UatBadge />
          <MaintenanceBadge />
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
      <GoogleTag />
      <Script
        src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
        strategy="lazyOnload"
      />
    </html>
  );
}
