"use client";

import { Button, Dialog, Field, Select } from "@booker-ops/ui";

export function CrmMetaDialog({
  open,
  linked,
  page,
  form,
  onPageChange,
  onFormChange,
  onConnect,
  onDisconnect,
  onClose,
}: {
  open: boolean;
  linked: boolean;
  page: string;
  form: string;
  onPageChange: (value: string) => void;
  onFormChange: (value: string) => void;
  onConnect: () => void;
  onDisconnect: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      description="Select a dummy Facebook Page and Lead Ads form to preview Meta Business linking inside Booker Ops CRM."
      footer={
        <>
          {linked ? (
            <Button onClick={onDisconnect} variant="secondary">
              Disconnect
            </Button>
          ) : null}
          <Button leadingIcon="check" onClick={onConnect} variant="primary">
            {linked ? "Save mapping" : "Connect Meta Page"}
          </Button>
        </>
      }
      onClose={onClose}
      open={open}
      title="Link Meta Business & Lead Ads (Demo)"
    >
      <div style={{ display: "grid", gap: 12 }}>
        <Field label="Facebook Page">
          <Select onChange={(e) => onPageChange(e.target.value)} value={page}>
            <option>Booker Ops Advisory UAE</option>
            <option>Booker Ops Tax &amp; Audit Dubai</option>
            <option>Booker Ops Advisory India</option>
            <option>Booker Ops GST &amp; Startup Desk Mumbai</option>
          </Select>
        </Field>
        <Field label="Lead Ads Form">
          <Select onChange={(e) => onFormChange(e.target.value)} value={form}>
            <option>UAE Corporate Tax &amp; VAT Q4 Form</option>
            <option>Freezone Audit Consultation Form</option>
            <option>India GST &amp; Startup Tax Q3</option>
            <option>D2C &amp; Export Compliance FY26</option>
          </Select>
        </Field>
      </div>
    </Dialog>
  );
}
