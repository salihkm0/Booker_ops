"use client";

import { Button, Dialog, type IconName } from "@booker-ops/ui";
import { useState, type ReactNode } from "react";

export function ActionDialogButton({
  label,
  dialogTitle,
  dialogDescription,
  variant = "primary",
  leadingIcon = "plus",
  children,
}: {
  label: string;
  dialogTitle: string;
  dialogDescription: string;
  variant?: "primary" | "secondary" | "ghost";
  leadingIcon?: IconName;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button leadingIcon={leadingIcon} onClick={() => setOpen(true)} variant={variant}>
        {label}
      </Button>
      <Dialog
        description={dialogDescription}
        footer={
          <>
            <Button onClick={() => setOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)} variant="primary">
              Done
            </Button>
          </>
        }
        onClose={() => setOpen(false)}
        open={open}
        title={dialogTitle}
      >
        {children ?? (
          <p className="bo-muted" style={{ margin: 0, fontSize: 13 }}>
            UI preview dialog for <strong>{label}</strong>. API integration is deferred.
          </p>
        )}
      </Dialog>
    </>
  );
}
