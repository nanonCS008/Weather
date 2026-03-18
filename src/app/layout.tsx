import type { Metadata } from "next";
import "./flood-globals.css";
import { LocationProvider } from "@/lib/locationContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Flood Forecast",
  description: "Simple flood risk alerts for communities in Thailand.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <LocationProvider>
          <AppShell>{children}</AppShell>
        </LocationProvider>
      </body>
    </html>
  );
}
