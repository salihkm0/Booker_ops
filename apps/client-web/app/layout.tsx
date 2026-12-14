import type { Metadata } from "next";
import { WorkspaceShell, type NavSection } from "@booker-ops/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "Booker Ops | Client Portal",
  description:
    "Secure client workspace for reports, documents, requests and work updates.",
};
const navigation: NavSection[] = [
  { items: [{ label: "Overview", href: "/", icon: "grid", active: true }] },
  {
    label: "My business",
    items: [
      { label: "Work status", href: "/work", icon: "briefcase" },
      { label: "Documents", href: "/documents", icon: "file" },
      { label: "Reports", href: "/reports", icon: "chart" },
    ],
  },
  {
    label: "Get support",
    items: [
      { label: "Requests", href: "/requests", icon: "inbox", count: "2" },
      { label: "Messages", href: "/messages", icon: "message" },
    ],
  },
];
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <WorkspaceShell
          appName="Client portal"
          sections={navigation}
          user="Northwind Trading"
          role="Client workspace"
        >
          {children}
        </WorkspaceShell>
      </body>
    </html>
  );
}
