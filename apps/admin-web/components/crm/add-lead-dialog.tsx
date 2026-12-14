"use client";

import { Button, Dialog, Field, Input, Select } from "@booker-ops/ui";
import { useState } from "react";
import type { LeadRecord } from "../../lib/admin-data";

export function AddLeadDialog({
  open,
  currency = "AED",
  existingLeads,
  onClose,
  onCreateLead,
}: {
  open: boolean;
  currency?: "AED" | "INR";
  existingLeads: LeadRecord[];
  onClose: () => void;
  onCreateLead: (input: {
    company: string;
    contact: string;
    email: string;
    phone: string;
    source: LeadRecord["source"];
    service: string;
    fee: string;
    duplicateRisk: boolean;
  }) => void;
}) {
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState<LeadRecord["source"]>("Website");
  const [service, setService] = useState(
    currency === "INR" ? "Monthly GST + Tally Close" : "Corporate Tax + Bookkeeping",
  );
  const [fee, setFee] = useState(currency === "INR" ? "INR 4,50,000" : "AED 32,000");

  const duplicateDetected = Boolean(
    (email.trim() &&
      existingLeads.some((l) => l.email.toLowerCase() === email.trim().toLowerCase())) ||
    (phone.trim() && existingLeads.some((l) => l.phone === phone.trim())),
  );

  function handleSubmit() {
    if (!company.trim() || !contact.trim()) return;
    onCreateLead({
      company: company.trim(),
      contact: contact.trim(),
      email: email.trim() || "contact@company.ae",
      phone:
        phone.trim() || (currency === "INR" ? "+91 98200 00000" : "+971 50 000 0000"),
      source,
      service: service.trim(),
      fee: fee.trim() || (currency === "INR" ? "INR 3,60,000" : "AED 24,000"),
      duplicateRisk: duplicateDetected,
    });
    setCompany("");
    setContact("");
    setEmail("");
    setPhone("");
  }

  return (
    <Dialog
      description="Capture a new prospect with live phone/email duplicate detection and source routing."
      footer={
        <>
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>
          <Button
            disabled={!company.trim() || !contact.trim()}
            onClick={handleSubmit}
            variant="primary"
          >
            Create lead
          </Button>
        </>
      }
      onClose={onClose}
      open={open}
      title="Add New Lead"
    >
      <div style={{ display: "grid", gap: 12 }}>
        {duplicateDetected ? (
          <div
            style={{
              padding: "8px 10px",
              borderRadius: "var(--bo-radius-md)",
              background: "var(--bo-amber-soft)",
              color: "#a16207",
              fontSize: 12,
            }}
          >
            Duplicate check alert: an existing lead shares this phone number or email.
          </div>
        ) : null}
        <Field label="Company name">
          <Input
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Horizon Logistics LLC"
            value={company}
          />
        </Field>
        <div className="bo-grid bo-grid-2">
          <Field label="Contact name">
            <Input
              onChange={(e) => setContact(e.target.value)}
              placeholder="Full name"
              value={contact}
            />
          </Field>
          <Field label="Source">
            <Select
              onChange={(e) => setSource(e.target.value as LeadRecord["source"])}
              value={source}
            >
              <option value="Meta Ads">Meta Ads</option>
              <option value="Website">Website</option>
              <option value="Referral">Referral</option>
              <option value="Walk-in">Walk-in</option>
            </Select>
          </Field>
        </div>
        <div className="bo-grid bo-grid-2">
          <Field label="Email">
            <Input
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                currency === "INR" ? "finance@company.in" : "finance@company.ae"
              }
              value={email}
            />
          </Field>
          <Field label="Phone">
            <Input
              onChange={(e) => setPhone(e.target.value)}
              placeholder={currency === "INR" ? "+91 98..." : "+971 50 ..."}
              value={phone}
            />
          </Field>
        </div>
        <div className="bo-grid bo-grid-2">
          <Field label="Services of interest">
            <Input onChange={(e) => setService(e.target.value)} value={service} />
          </Field>
          <Field label={`Estimated fee (${currency})`}>
            <Input onChange={(e) => setFee(e.target.value)} value={fee} />
          </Field>
        </div>
      </div>
    </Dialog>
  );
}
