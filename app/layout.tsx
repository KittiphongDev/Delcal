import type { Metadata, Viewport } from "next";
import { Nunito_Sans, Varela_Round } from "next/font/google";
import { ThemeProvider, themeBootScript } from "@/components/theme";
import "./globals.css";

const varela = Varela_Round({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-varela",
  display: "swap",
});

const nunito = Nunito_Sans({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Delcal",
  description: "Your daily missions, and a coach who knows them.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Delcal",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // viewport-fit=cover lets the layout use env(safe-area-inset-*) on the notch.
  viewportFit: "cover",
  // Zoom stays enabled — never disable it.
  themeColor: "#14110c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className={`${varela.variable} ${nunito.variable} antialiased`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
