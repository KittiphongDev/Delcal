import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Mitr, Noto_Sans_Thai, Nunito_Sans, Varela_Round } from "next/font/google";
import { ThemeProvider, themeBootScript } from "@/components/theme";
import { I18nProvider } from "@/components/i18n-provider";
import { DEFAULT_LOCALE, LANG_COOKIE, isLocale } from "@/lib/i18n";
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

// Thai counterparts: Mitr is rounded and geometric like Varela Round, and
// Noto Sans Thai carries the body text. Only loaded when <html lang="th">
// actually references them.
const mitr = Mitr({
  weight: ["400", "500"],
  subsets: ["thai"],
  variable: "--font-mitr",
  display: "swap",
});

const notoThai = Noto_Sans_Thai({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai"],
  variable: "--font-noto-thai",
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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The cookie mirrors the account's saved language, so the server renders in
  // the right language on the very first paint.
  const jar = await cookies();
  const cookieLang = jar.get(LANG_COOKIE)?.value;
  const locale = isLocale(cookieLang) ? cookieLang : DEFAULT_LOCALE;

  return (
    // The font variables live on <html>, not <body>: --font-display/--font-sans
    // are composed at :root, and var() there can only see variables declared on
    // this same element.
    <html
      lang={locale}
      data-theme="dark"
      className={`${varela.variable} ${nunito.variable} ${mitr.variable} ${notoThai.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="antialiased">
        <I18nProvider initial={locale}>
          <ThemeProvider>{children}</ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
