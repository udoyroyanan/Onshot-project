import { DonorProfile, HospitalProfile, EmergencyRequest, UserDoc, UserRole } from "../types";

const mockTimestamp = {
  toDate: () => new Date()
};

export const MOCK_DONORS_SEED: DonorProfile[] = [
  {
    uid: "sim-donor-1",
    fullName: "Kamrul Hasan",
    email: "donor@gmail.com",
    bloodGroup: "O+",
    phoneNumber: "01712345601",
    district: "Dhaka",
    area: "Dhanmondi",
    availability: "available",
    lastDonationDate: "2026-03-12",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  },
  {
    uid: "sim-donor-2",
    fullName: "Nusrat Jahan",
    email: "nusrat@gmail.com",
    bloodGroup: "A+",
    phoneNumber: "01812345602",
    district: "Dhaka",
    area: "Gulshan",
    availability: "available",
    lastDonationDate: "",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  },
  {
    uid: "sim-donor-3",
    fullName: "Sajjadul Islam",
    email: "sajjad@gmail.com",
    bloodGroup: "B+",
    phoneNumber: "01912345603",
    district: "Dhaka",
    area: "Mirpur",
    availability: "busy",
    lastDonationDate: "2026-05-01",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  },
  {
    uid: "sim-donor-4",
    fullName: "Tahmid Rahman",
    email: "tahmid@gmail.com",
    bloodGroup: "AB+",
    phoneNumber: "01512345604",
    district: "Chittagong",
    area: "Panchlaish",
    availability: "available",
    lastDonationDate: "",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  },
  {
    uid: "sim-donor-5",
    fullName: "Dr. Farhana Yasmin",
    email: "farhana@gmail.com",
    bloodGroup: "O-",
    phoneNumber: "01612345605",
    district: "Chittagong",
    area: "Halishahar",
    availability: "available",
    lastDonationDate: "2026-01-20",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  },
  {
    uid: "sim-donor-6",
    fullName: "Mahim Chowdhury",
    email: "mahim@gmail.com",
    bloodGroup: "A-",
    phoneNumber: "01712345606",
    district: "Sylhet",
    area: "Ambarkhana",
    availability: "available",
    lastDonationDate: "",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  },
  {
    uid: "sim-donor-7",
    fullName: "Ayesha Siddiqua",
    email: "ayesha@gmail.com",
    bloodGroup: "B-",
    phoneNumber: "01812345607",
    district: "Rajshahi",
    area: "Boalia",
    availability: "available",
    lastDonationDate: "2026-02-15",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  }
];

export const MOCK_HOSPITALS_SEED: HospitalProfile[] = [
  {
    uid: "sim-hospital-1",
    hospitalName: "Dhaka Medical College Hospital",
    contactPerson: "Dr. Munir Ahmed",
    phoneNumber: "01912345678",
    district: "Dhaka",
    area: "Ramna",
    address: "Secretariat Road, Ramna, Dhaka",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  },
  {
    uid: "sim-hospital-2",
    hospitalName: "Evercare Hospital Dhaka",
    contactPerson: "Prof. Dr. Shakil",
    phoneNumber: "01799988877",
    district: "Dhaka",
    area: "Gulshan",
    address: "Plot 81, Block E, Bashundhara R/A, Dhaka",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp
  }
];

export const MOCK_REQUESTS_SEED: EmergencyRequest[] = [
  {
    id: "sim-req-1",
    bloodGroup: "A+",
    hospitalName: "Dhaka Medical College Hospital",
    district: "Dhaka",
    area: "Ramna",
    contactNumber: "01912345678",
    notes: "Patient needs 2 bags of A+ blood immediately for cardiac surgery. Any donor please contact urgent!",
    status: "active",
    createdBy: "sim-patient-1",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp,
  },
  {
    id: "sim-req-2",
    bloodGroup: "O-",
    hospitalName: "Evercare Hospital Dhaka",
    district: "Dhaka",
    area: "Gulshan",
    contactNumber: "01799988877",
    notes: "Critical Thalassemia emergency patient. Requires rare O- negative blood group.",
    status: "active",
    createdBy: "sim-hospital-2",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp,
  },
  {
    id: "sim-req-3",
    bloodGroup: "B+",
    hospitalName: "Chittagong General Hospital",
    district: "Chittagong",
    area: "Panchlaish",
    contactNumber: "01812345678",
    notes: "Accident victim, successfully matched with local community donor Kamrul.",
    status: "completed",
    createdBy: "sim-patient-1",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp,
  }
];

export function initializeSimulatedDb() {
  if (!localStorage.getItem("bloodlife_has_seeded")) {
    localStorage.setItem("bloodlife_has_seeded", "true");
    
    // Store core users list
    const users: Record<string, UserDoc> = {
      "sim-donor-1": { uid: "sim-donor-1", email: "donor@gmail.com", role: "donor", createdAt: new Date().toISOString() },
      "sim-hospital-1": { uid: "sim-hospital-1", email: "hospital@gmail.com", role: "hospital", createdAt: new Date().toISOString() },
      "sim-patient-1": { uid: "sim-patient-1", email: "patient@gmail.com", role: "patient", fullName: "Anisur Rahman", phoneNumber: "01811223344", district: "Dhaka", area: "Mirpur", createdAt: new Date().toISOString() },
      "sim-admin-1": { uid: "sim-admin-1", email: "admin@gmail.com", role: "admin", fullName: "System Admin", createdAt: new Date().toISOString() }
    };
    
    localStorage.setItem("bloodlife_sim_users", JSON.stringify(users));
    localStorage.setItem("bloodlife_sim_donors", JSON.stringify(MOCK_DONORS_SEED));
    localStorage.setItem("bloodlife_sim_hospitals", JSON.stringify(MOCK_HOSPITALS_SEED));
    localStorage.setItem("bloodlife_sim_requests", JSON.stringify(MOCK_REQUESTS_SEED));
  }
}

// Simulated active session helper
export interface SimulatedSession {
  uid: string;
  email: string;
  role: UserRole;
  fullName?: string;
  hospitalName?: string;
}

export function getSimulatedDb() {
  initializeSimulatedDb();
  
  const users = JSON.parse(localStorage.getItem("bloodlife_sim_users") || "{}") as Record<string, UserDoc>;
  const donors = JSON.parse(localStorage.getItem("bloodlife_sim_donors") || "[]") as DonorProfile[];
  const hospitals = JSON.parse(localStorage.getItem("bloodlife_sim_hospitals") || "[]") as HospitalProfile[];
  const requests = JSON.parse(localStorage.getItem("bloodlife_sim_requests") || "[]") as EmergencyRequest[];
  
  return { users, donors, hospitals, requests };
}

export function saveSimulatedDb(data: {
  users?: Record<string, UserDoc>;
  donors?: DonorProfile[];
  hospitals?: HospitalProfile[];
  requests?: EmergencyRequest[];
}) {
  if (data.users) localStorage.setItem("bloodlife_sim_users", JSON.stringify(data.users));
  if (data.donors) localStorage.setItem("bloodlife_sim_donors", JSON.stringify(data.donors));
  if (data.hospitals) localStorage.setItem("bloodlife_sim_hospitals", JSON.stringify(data.hospitals));
  if (data.requests) localStorage.setItem("bloodlife_sim_requests", JSON.stringify(data.requests));
}
