import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/cart-context";
import { ToastProvider } from "@/components/ui/toast";
import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Why So Cheezy! — Cheesy Food Delivered to Your Doorstep",
    template: "%s | Why So Cheezy!",
  },
  description:
    "Order cheesy, delicious food from Why So Cheezy! Freshly prepared meals delivered to your doorstep.",
  keywords: ["Why So Cheezy", "food delivery", "cheesy food", "cloud kitchen", "pizza delivery"],
  authors: [{ name: "Why So Cheezy!" }],
  openGraph: {
    title: "Why So Cheezy! — Cheesy Food Delivered",
    description:
      "Order cheesy, delicious food from Why So Cheezy! Fresh homemade meals delivered to your doorstep.",
    type: "website",
    locale: "en_IN",
    siteName: "Why So Cheezy!",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ca8a04",
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: 'Why So Cheezy!',
  description: 'Cheesy, delicious homemade food delivered to your doorstep. Pizza, Biryani, Meals, and more.',
  url: 'https://why-socheezy.vercel.app',
  servesCuisine: ['Indian', 'Italian', 'Fast Food'],
  priceRange: '₹',
  currenciesAccepted: 'INR',
  paymentAccepted: ['Cash', 'UPI'],
  areaServed: { '@type': 'City', name: 'Kakdwip' },
  hasMenu: { '@type': 'Menu', name: 'Why So Cheezy! Menu' },
  email: 'chandranidas777@zohomail.in',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-gradient-to-b from-gray-50 to-white text-gray-900 antialiased">
        <CartProvider>
          <ToastProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </ToastProvider>
        </CartProvider>
      </body>
    </html>
  );
}
