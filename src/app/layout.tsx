import "./globals.css";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Student Registry | PEN Global",
  description: "Student Management System — Registry module.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="font-sans">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
