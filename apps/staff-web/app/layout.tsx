import type { Metadata } from "next";
import { WorkspaceShell, type NavSection } from "@booker-ops/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "Booker Ops | Administration",
  description: "Governance and configuration for Booker Ops.",
};

const navigation: NavSection[] = [
  { items: [{ label: "Overview", href: "/", icon: "grid", active: true }] },
  {
    label: "Workspace setup",
    items: [
      { label: "Organization", href: "/organization", icon: "building" },
      { label: "Users & roles", href: "/users", icon: "users" },
      { label: "Services", href: "/services", icon: "briefcase" },
      { label: "Workflow templates", href: "/workflows", icon: "clipboard" },
    ],
  },
  {
    label: "Governance",
    items: [
      { label: "Permissions", href: "/permissions", icon: "shield" },
      { label: "Audit log", href: "/audit", icon: "file" },
      { label: "Settings", href: "/settings", icon: "settings" },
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
          appName="Administration"
          sections={navigation}
          user="Platform Admin"
          role="System administrator"
        >
          {children}
        </WorkspaceShell>
      </body>
    </html>
  );
}
