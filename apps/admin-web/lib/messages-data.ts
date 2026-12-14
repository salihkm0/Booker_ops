export type ChatMessage = {
  sender: string;
  time: string;
  body: string;
  avatarUrl?: string;
  attachments?: string[];
};

export type Thread = {
  id: string;
  title: string;
  scope: "Internal" | "Client Portal";
  unread: number;
  messages: ChatMessage[];
};

export const INITIAL_UAE_THREADS: Thread[] = [
  {
    id: "t1",
    title: "#vat-q4-review · Al Noor Trading",
    scope: "Internal",
    unread: 2,
    messages: [
      {
        sender: "A. Khan",
        time: "08:42",
        body: "Morning team — starting Q4 VAT reconciliation for Al Noor Trading LLC (WRK-2026-01842).",
      },
      {
        sender: "Tariq Mansoor",
        time: "08:56",
        body: "Bank reconciliation for Nov is matched; waiting on 2 supplier tax invoices from their procurement team.",
      },
      {
        sender: "S. Joseph",
        time: "09:05",
        body: "I checked the Document Vault — the October customs declaration PDF is already uploaded under v2.0.",
      },
      {
        sender: "Tariq Mansoor",
        time: "09:14",
        body: "Great, thanks! I also flagged a reverse-charge adjustment on their AWS & SaaS invoices for AED 1,420.",
      },
      {
        sender: "Maya Okafor",
        time: "09:24",
        body: "Good catch on the reverse-charge entry. Did you verify their supplier TRN on the FTA portal?",
      },
      {
        sender: "Tariq Mansoor",
        time: "09:29",
        body: "Yes, TRN 100492817200003 is active and matches the trade license renewal.",
      },
      {
        sender: "Maya Okafor",
        time: "09:32",
        body: "Please keep client chat separate until partner sign-off. Once the two missing supplier invoices arrive, move the Work item to Under Review.",
      },
      {
        sender: "A. Khan",
        time: "09:41",
        body: "Understood — I've queued a follow-up request in Client Portal so the client gets an automatic reminder.",
      },
      {
        sender: "Tariq Mansoor",
        time: "09:48",
        body: "Draft VAT 201 summary is saved in the work checklist; ready for final tie-out once those two PDFs land.",
      },
    ],
  },
  {
    id: "t2",
    title: "Client Thread · Crescent Hospitality Group",
    scope: "Client Portal",
    unread: 1,
    messages: [
      {
        sender: "S. Joseph",
        time: "Dec 05, 11:10",
        body: "Hi Faisal, please upload your renewed Trade License and November ENBD statement when convenient.",
      },
      {
        sender: "Client · Faisal",
        time: "Dec 05, 16:40",
        body: "Uploaded signed trade license renewal PDF in Document Vault. Will share the bank statement tomorrow morning.",
      },
      {
        sender: "S. Joseph",
        time: "Yesterday, 10:05",
        body: "Received the trade license — thank you! Our team has archived the previous version and updated the expiry reminder.",
      },
      {
        sender: "Client · Faisal",
        time: "Yesterday, 14:22",
        body: "Also uploaded the ENBD November CSV and PDF statements under Monthly Bookkeeping.",
      },
      {
        sender: "Maya Okafor",
        time: "Today, 09:10",
        body: "Thank you Faisal, we have everything needed to complete the November close.",
      },
      {
        sender: "S. Joseph",
        time: "Today, 09:15",
        body: "Confirmed! We are reconciling the November ledger now and will publish the draft management report by Thursday.",
      },
    ],
  },
  {
    id: "t3",
    title: "#onboarding-handoffs",
    scope: "Internal",
    unread: 0,
    messages: [
      {
        sender: "Layla Nasser",
        time: "Dec 03, 13:20",
        body: "Noor Interiors Studio converted from Won lead LD-9038 → CUST-1140.",
      },
      {
        sender: "O. Haddad",
        time: "Dec 03, 14:05",
        body: "Signed engagement letter and AED 24,000 annual bookkeeping plan attached.",
      },
      {
        sender: "Maya Okafor",
        time: "Dec 04, 09:40",
        body: "Great handoff. Let's prioritize KYC verification so Accounts can start this week.",
      },
      {
        sender: "Layla Nasser",
        time: "Dec 04, 10:15",
        body: "4 of 5 mandatory KYC checklist items verified; waiting on Emirates ID copy for the second shareholder.",
      },
      {
        sender: "A. Khan",
        time: "Dec 05, 11:30",
        body: "Ping me once KYC is 100% so I can assign the first monthly bookkeeping Work Number.",
      },
    ],
  },
];

export const INITIAL_INDIA_THREADS: Thread[] = [
  {
    id: "in-t1",
    title: "#gst-nov-review · Mehta Pharma",
    scope: "Internal",
    unread: 2,
    messages: [
      {
        sender: "P. Sharma",
        time: "09:15 IST",
        body: "Morning team — starting November GSTR-2B vs books reconciliation for Mehta Pharma Exports (WK-IN-2026-02842).",
      },
      {
        sender: "A. Iyer",
        time: "09:28 IST",
        body: "Matched 148 purchase invoices; flagging 2 B2B vendor mismatches totaling INR 42,600.",
      },
      {
        sender: "Priya Nair",
        time: "09:45 IST",
        body: "Keep Client Thread separate until PMT-06 challan review is approved.",
      },
    ],
  },
  {
    id: "in-t2",
    title: "Client Thread · Kaveri Agro Tech",
    scope: "Client Portal",
    unread: 1,
    messages: [
      {
        sender: "A. Iyer",
        time: "Yesterday, 14:10 IST",
        body: "Hi Rajesh, please upload November HDFC Current Account PDF statement in Vault.",
      },
      {
        sender: "Client · Rajesh",
        time: "Today, 10:05 IST",
        body: "Uploaded the HDFC Nov CSV & PDF statements for monthly close.",
      },
    ],
  },
];
