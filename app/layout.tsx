import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prostarm Instant Sizing & Proposal Engine",
  description:
    "Industrial B2B UPS, Battery Bank & Switchgear Sizing Calculator and Instant PDF Proposal Generator for Prostarm Info Systems Ltd.",
  icons: {
    icon: "/prostarm-logo.png",
    apple: "/prostarm-logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body
        className="min-h-full flex flex-col bg-[#F4F7FA] text-[#0F172A]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
