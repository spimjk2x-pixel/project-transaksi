import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Input Transaksi Karyawan",
  description:
    "Aplikasi input nomor transaksi karyawan — cepat, mudah, dan mobile-friendly.",
  robots: "noindex, nofollow",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#6366f1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: "'Inter', system-ui, sans-serif",
              borderRadius: "12px",
              padding: "14px 18px",
              fontSize: "14px",
            },
          }}
          richColors
          closeButton
        />
      </body>
    </html>
  );
}
