import "@fontsource-variable/inter";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata = {
  title: {
    default: "Viraz",
    template: "%s | Viraz",
  },
  description: "Viraz - multi-vendor online marketplace in Bangladesh",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col font-sans antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
