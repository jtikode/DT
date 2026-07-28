import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Drishyam Clinic Payment Tracker",
  description: "Payment collection tracker for Drishyam clinics",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
