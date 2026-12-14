export type TeamMemberRecord = {
  id: string;
  name: string;
  initials: string;
  roles: string[];
  department: string;
  manager: string;
  activeWork: number;
  status: "Active" | "Invited";
};

export type StaffPerformanceMetric = {
  memberId: string;
  name: string;
  initials: string;
  department: string;
  role: string;
  targetHours: number;
  loggedHours: number;
  billableHours: number;
  tasksCompleted: number;
  tasksInReview: number;
  slaOnTimePct: number;
  avgCycleDays: number;
};

export const UAE_TEAM_MEMBERS: TeamMemberRecord[] = [
  {
    id: "U-1",
    name: "Maya Okafor",
    initials: "MO",
    roles: ["Partner / Manager"],
    department: "Executive",
    manager: "—",
    activeWork: 6,
    status: "Active",
  },
  {
    id: "U-2",
    name: "A. Khan",
    initials: "AK",
    roles: ["Accounts Manager", "Staff"],
    department: "Tax & VAT",
    manager: "Maya Okafor",
    activeWork: 14,
    status: "Active",
  },
  {
    id: "U-3",
    name: "S. Joseph",
    initials: "SJ",
    roles: ["Staff"],
    department: "Bookkeeping",
    manager: "A. Khan",
    activeWork: 19,
    status: "Active",
  },
  {
    id: "U-4",
    name: "O. Haddad",
    initials: "OH",
    roles: ["Sales"],
    department: "Growth",
    manager: "Maya Okafor",
    activeWork: 8,
    status: "Active",
  },
  {
    id: "U-5",
    name: "L. Nasser",
    initials: "LN",
    roles: ["Onboarding", "Sales"],
    department: "Client Success",
    manager: "A. Khan",
    activeWork: 5,
    status: "Invited",
  },
];

export const INDIA_TEAM_MEMBERS: TeamMemberRecord[] = [
  {
    id: "IN-U-1",
    name: "Priya Nair",
    initials: "PN",
    roles: ["Partner / Manager"],
    department: "Executive · Mumbai",
    manager: "—",
    activeWork: 8,
    status: "Active",
  },
  {
    id: "IN-U-2",
    name: "P. Sharma",
    initials: "PS",
    roles: ["Accounts Manager", "Staff"],
    department: "GST & Direct Tax",
    manager: "Priya Nair",
    activeWork: 16,
    status: "Active",
  },
  {
    id: "IN-U-3",
    name: "A. Iyer",
    initials: "AI",
    roles: ["Staff"],
    department: "Bookkeeping · BLR",
    manager: "P. Sharma",
    activeWork: 21,
    status: "Active",
  },
  {
    id: "IN-U-4",
    name: "K. Mehra",
    initials: "KM",
    roles: ["Sales"],
    department: "Growth · Delhi NCR",
    manager: "Priya Nair",
    activeWork: 11,
    status: "Active",
  },
  {
    id: "IN-U-5",
    name: "N. Kulkarni",
    initials: "NK",
    roles: ["Onboarding", "Sales"],
    department: "Client Success",
    manager: "P. Sharma",
    activeWork: 7,
    status: "Invited",
  },
];

export const UAE_PERFORMANCE_METRICS: StaffPerformanceMetric[] = [
  {
    memberId: "U-1",
    name: "Maya Okafor",
    initials: "MO",
    department: "Executive",
    role: "Partner / Manager",
    targetHours: 40,
    loggedHours: 36.5,
    billableHours: 29.0,
    tasksCompleted: 14,
    tasksInReview: 3,
    slaOnTimePct: 98,
    avgCycleDays: 1.4,
  },
  {
    memberId: "U-2",
    name: "A. Khan",
    initials: "AK",
    department: "Tax & VAT",
    role: "Accounts Manager",
    targetHours: 40,
    loggedHours: 39.0,
    billableHours: 33.5,
    tasksCompleted: 21,
    tasksInReview: 4,
    slaOnTimePct: 96,
    avgCycleDays: 1.7,
  },
  {
    memberId: "U-3",
    name: "S. Joseph",
    initials: "SJ",
    department: "Bookkeeping",
    role: "Staff",
    targetHours: 40,
    loggedHours: 41.5,
    billableHours: 36.0,
    tasksCompleted: 26,
    tasksInReview: 5,
    slaOnTimePct: 91,
    avgCycleDays: 2.1,
  },
  {
    memberId: "U-4",
    name: "O. Haddad",
    initials: "OH",
    department: "Growth",
    role: "Sales",
    targetHours: 40,
    loggedHours: 34.0,
    billableHours: 24.5,
    tasksCompleted: 12,
    tasksInReview: 2,
    slaOnTimePct: 89,
    avgCycleDays: 2.4,
  },
  {
    memberId: "U-5",
    name: "L. Nasser",
    initials: "LN",
    department: "Client Success",
    role: "Onboarding",
    targetHours: 40,
    loggedHours: 31.5,
    billableHours: 23.0,
    tasksCompleted: 15,
    tasksInReview: 2,
    slaOnTimePct: 95,
    avgCycleDays: 1.8,
  },
];

export const INDIA_PERFORMANCE_METRICS: StaffPerformanceMetric[] = [
  {
    memberId: "IN-U-1",
    name: "Priya Nair",
    initials: "PN",
    department: "Executive · Mumbai",
    role: "Partner / Manager",
    targetHours: 40,
    loggedHours: 38.0,
    billableHours: 30.5,
    tasksCompleted: 16,
    tasksInReview: 3,
    slaOnTimePct: 98,
    avgCycleDays: 1.3,
  },
  {
    memberId: "IN-U-2",
    name: "P. Sharma",
    initials: "PS",
    department: "GST & Direct Tax",
    role: "Accounts Manager",
    targetHours: 40,
    loggedHours: 40.5,
    billableHours: 35.0,
    tasksCompleted: 24,
    tasksInReview: 4,
    slaOnTimePct: 95,
    avgCycleDays: 1.6,
  },
  {
    memberId: "IN-U-3",
    name: "A. Iyer",
    initials: "AI",
    department: "Bookkeeping · BLR",
    role: "Staff",
    targetHours: 40,
    loggedHours: 42.0,
    billableHours: 37.5,
    tasksCompleted: 28,
    tasksInReview: 6,
    slaOnTimePct: 92,
    avgCycleDays: 2.0,
  },
  {
    memberId: "IN-U-4",
    name: "K. Mehra",
    initials: "KM",
    department: "Growth · Delhi NCR",
    role: "Sales",
    targetHours: 40,
    loggedHours: 35.5,
    billableHours: 25.0,
    tasksCompleted: 13,
    tasksInReview: 2,
    slaOnTimePct: 90,
    avgCycleDays: 2.3,
  },
  {
    memberId: "IN-U-5",
    name: "N. Kulkarni",
    initials: "NK",
    department: "Client Success",
    role: "Onboarding",
    targetHours: 40,
    loggedHours: 33.0,
    billableHours: 24.5,
    tasksCompleted: 17,
    tasksInReview: 3,
    slaOnTimePct: 94,
    avgCycleDays: 1.9,
  },
];
