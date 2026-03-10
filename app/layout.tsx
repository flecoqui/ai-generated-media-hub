import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";

import type { ReactNode } from "react";

import { AppShell } from "./components/layout/AppShell";
import { SettingsProvider } from "./components/settings/SettingsProvider";

export const metadata: Metadata = {
  title: "Modern Media Hub",
  description: "Explore photos, music, radio, video, and live TV from a single hub.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SettingsProvider>
          <AppShell>{children}</AppShell>
        </SettingsProvider>
      </body>
    </html>
  );
}
