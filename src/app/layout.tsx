import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/hooks/useAuth";
import { OnlineStatusProvider } from "@/hooks/useOnlineStatus";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CoupleSync - Connect with Your Partner",
  description:
    "Share lists, send nudges, and strengthen your relationship in real-time. The simplest way for couples to stay connected.",
  applicationName: "CoupleSync",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CoupleSync",
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  keywords: [
    "couple",
    "relationship",
    "connect",
    "shared lists",
    "nudge",
    "love",
    "LDR",
    "long distance",
  ],
  openGraph: {
    type: "website",
    title: "CoupleSync - Connect with Your Partner",
    description:
      "Share lists, send nudges, and strengthen your relationship in real-time.",
    siteName: "CoupleSync",
  },
  twitter: {
    card: "summary",
    title: "CoupleSync - Connect with Your Partner",
    description:
      "Share lists, send nudges, and strengthen your relationship in real-time.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/service-worker.js').then(
                    function(registration) {
                      console.log('ServiceWorker registration successful');
                    },
                    function(err) {
                      console.log('ServiceWorker registration failed: ', err);
                    }
                  );
                });
              }
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
      >
        <AuthProvider>
          <OnlineStatusProvider>
            {children}
          </OnlineStatusProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
