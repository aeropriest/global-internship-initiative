import type { Metadata, Viewport } from "next";
import "../styles/globals.scss";

export const metadata: Metadata = {
  title: "Global Internship Initiative | 59club Academy",
  description: "Join the Global Internship Initiative - connecting motivated graduates with leading clubs worldwide. Quality talent, better service, higher revenue.",
  keywords: "internship, hospitality, golf, club management, global talent, 59club",
  authors: [{ name: "59club Academy" }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
