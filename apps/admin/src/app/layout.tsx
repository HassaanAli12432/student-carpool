import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Carpool Campus Admin",
  description: "Verification and operations dashboard for Carpool Campus"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
