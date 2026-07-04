import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_DESCRIPTION =
  "AI-powered legal discovery management. Help divorce clients collect the right documents while giving paralegals full visibility and AI assistance.";

export const metadata: Metadata = {
  title: "Discovery Tracker — AI-powered discovery document collection",
  description: SITE_DESCRIPTION,
  applicationName: "Discovery Tracker",
  keywords: [
    "legal discovery",
    "document collection",
    "divorce discovery",
    "paralegal software",
    "client portal",
    "AI legal assistant",
  ],
  openGraph: {
    type: "website",
    siteName: "Discovery Tracker",
    title: "Discovery Tracker — AI-powered discovery document collection",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Discovery Tracker — AI-powered discovery document collection",
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
