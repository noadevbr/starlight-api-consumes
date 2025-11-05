import type { Metadata } from "next";
import './globals.css';

export const metadata: Metadata = {
  title: "Star Light API Consumes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="br">
      <body>
        {children}
      </body>
    </html>
  );
}
