
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sign In | Support AI Manager",
  description: "Sign in to your Support AI Manager account.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
