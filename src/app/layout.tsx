import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "NEXORA — Learn Beyond Boundaries",
  description: "An open-source learning platform for a more connected world."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
