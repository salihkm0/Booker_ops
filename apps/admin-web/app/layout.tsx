import type { Metadata } from "next";
import { AdminWorkspaceShell } from "../components/shell/admin-workspace-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "Booker Ops | Admin Workspace",
  description: "The operational workspace for Booker Ops teams.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AdminWorkspaceShell>{children}</AdminWorkspaceShell>
      </body>
    </html>
  );
}
