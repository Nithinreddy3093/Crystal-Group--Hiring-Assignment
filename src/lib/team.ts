import { TeamMember } from "./types";

export const MANAGER_USER: TeamMember = {
  id: "mgr-01",
  name: "Ananya Rao",
  email: "ananya.rao@crystalgroup.in",
  role: "manager",
  title: "Operations Manager",
  department: "Leadership",
  avatarInitials: "AR",
};

export const EMPLOYEES: TeamMember[] = [
  {
    id: "emp-01",
    name: "Aarav Mehta",
    email: "aarav.mehta@crystalgroup.in",
    role: "employee",
    title: "Cold Storage Supervisor",
    department: "Cold Storage Ops",
    avatarInitials: "AM",
  },
  {
    id: "emp-02",
    name: "Priya Nair",
    email: "priya.nair@crystalgroup.in",
    role: "employee",
    title: "Temperature QA Analyst",
    department: "Quality & Compliance",
    avatarInitials: "PN",
  },
  {
    id: "emp-03",
    name: "Rohan Verma",
    email: "rohan.verma@crystalgroup.in",
    role: "employee",
    title: "Fleet Dispatch Coordinator",
    department: "Fleet & Dispatch",
    avatarInitials: "RV",
  },
  {
    id: "emp-04",
    name: "Sneha Iyer",
    email: "sneha.iyer@crystalgroup.in",
    role: "employee",
    title: "Reefer Maintenance Tech",
    department: "Fleet & Dispatch",
    avatarInitials: "SI",
  },
  {
    id: "emp-05",
    name: "Kabir Sharma",
    email: "kabir.sharma@crystalgroup.in",
    role: "employee",
    title: "Inventory Control Associate",
    department: "Cold Storage Ops",
    avatarInitials: "KS",
  },
  {
    id: "emp-06",
    name: "Meera Krishnan",
    email: "meera.krishnan@crystalgroup.in",
    role: "employee",
    title: "Client Fulfillment Lead",
    department: "Client Fulfillment",
    avatarInitials: "MK",
  },
  {
    id: "emp-07",
    name: "Vikram Joshi",
    email: "vikram.joshi@crystalgroup.in",
    role: "employee",
    title: "Dock Operations Associate",
    department: "Cold Storage Ops",
    avatarInitials: "VJ",
  },
  {
    id: "emp-08",
    name: "Divya Kulkarni",
    email: "divya.kulkarni@crystalgroup.in",
    role: "employee",
    title: "IoT Sensor Specialist",
    department: "Quality & Compliance",
    avatarInitials: "DK",
  },
  {
    id: "emp-09",
    name: "Arjun Deshmukh",
    email: "arjun.deshmukh@crystalgroup.in",
    role: "employee",
    title: "Route Optimization Analyst",
    department: "Fleet & Dispatch",
    avatarInitials: "AD",
  },
  {
    id: "emp-10",
    name: "Nisha Patel",
    email: "nisha.patel@crystalgroup.in",
    role: "employee",
    title: "Packaging Compliance Officer",
    department: "Quality & Compliance",
    avatarInitials: "NP",
  },
  {
    id: "emp-11",
    name: "Siddharth Rao",
    email: "siddharth.rao@crystalgroup.in",
    role: "employee",
    title: "Night Shift Lead",
    department: "Cold Storage Ops",
    avatarInitials: "SR",
  },
  {
    id: "emp-12",
    name: "Tanya Bose",
    email: "tanya.bose@crystalgroup.in",
    role: "employee",
    title: "Key Account Coordinator",
    department: "Client Fulfillment",
    avatarInitials: "TB",
  },
  {
    id: "emp-13",
    name: "Harshvardhan Singh",
    email: "harsh.singh@crystalgroup.in",
    role: "employee",
    title: "Forklift & Bay Operator",
    department: "Cold Storage Ops",
    avatarInitials: "HS",
  },
  {
    id: "emp-14",
    name: "Anjali Menon",
    email: "anjali.menon@crystalgroup.in",
    role: "employee",
    title: "Cold Chain Auditor",
    department: "Quality & Compliance",
    avatarInitials: "AM",
  },
  {
    id: "emp-15",
    name: "Devansh Kapoor",
    email: "devansh.kapoor@crystalgroup.in",
    role: "employee",
    title: "Driver Safety Coordinator",
    department: "Fleet & Dispatch",
    avatarInitials: "DC",
  },
  {
    id: "emp-16",
    name: "Pooja Hegde",
    email: "pooja.hegde@crystalgroup.in",
    role: "employee",
    title: "Order Escalation Specialist",
    department: "Client Fulfillment",
    avatarInitials: "PH",
  },
  {
    id: "emp-17",
    name: "Nikhil Bansal",
    email: "nikhil.bansal@crystalgroup.in",
    role: "employee",
    title: "Refrigeration Engineer",
    department: "Fleet & Dispatch",
    avatarInitials: "NB",
  },
  {
    id: "emp-18",
    name: "Ritu Chatterjee",
    email: "ritu.chatterjee@crystalgroup.in",
    role: "employee",
    title: "Pharma SLA Coordinator",
    department: "Client Fulfillment",
    avatarInitials: "RC",
  },
  {
    id: "emp-19",
    name: "Karthik Subramanian",
    email: "karthik.s@crystalgroup.in",
    role: "employee",
    title: "Warehouse Telemetry Tech",
    department: "Cold Storage Ops",
    avatarInitials: "KS",
  },
  {
    id: "emp-20",
    name: "Zoya Khan",
    email: "zoya.khan@crystalgroup.in",
    role: "employee",
    title: "Documentation & Dispatch Clerk",
    department: "Client Fulfillment",
    avatarInitials: "ZK",
  },
];

export const ALL_USERS: TeamMember[] = [MANAGER_USER, ...EMPLOYEES];

export function findUserById(id: string): TeamMember | undefined {
  return ALL_USERS.find((u) => u.id === id);
}

export function formatMonthLabel(ym: string): string {
  const [yearStr, monthStr] = ym.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return ym;
  const date = new Date(Date.UTC(year, month - 1, 1));
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getRecentMonths(count = 6): string[] {
  const now = new Date();
  const months: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    months.push(`${y}-${m}`);
  }
  return months;
}
