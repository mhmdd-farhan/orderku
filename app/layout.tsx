import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OrderKu - Automate Your WhatsApp Orders",
  icons: {
    icon: "/favicon.ico",
  },
  description:
    "SaaS platform for small businesses to manage orders from WhatsApp customers. Receive orders, manage deliveries, and track order status automatically.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
