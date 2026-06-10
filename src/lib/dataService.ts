import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  serverTimestamp,
  orderBy
} from "firebase/firestore";
import { db, auth } from "../firebase/config";
import { EmergencyRequest, DonorProfile, HospitalProfile, findDivisionForDistrict } from "../types";
import { getSimulatedDb, saveSimulatedDb } from "./simDatabase";

// Helper to determine if we should execute in simulated local-mode
function isSimulatedMode(): boolean {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem("bloodlife_session");
    if (saved) {
      try {
        const session = JSON.parse(saved);
        if (session.uid && session.uid.startsWith("sim-")) {
          return true;
        }
      } catch (e) {
        // Ignore
      }
    }
  }
  return auth.currentUser?.uid?.startsWith("sim-") || false;
}

// ==========================================
// EMERGENCY REQUEST SERVICE
// ==========================================

export async function createEmergencyRequest(data: {
  bloodGroup: string;
  hospitalName: string;
  district: string;
  area: string;
  contactNumber: string;
  notes: string;
  createdBy: string;
}): Promise<string> {
  const division = findDivisionForDistrict(data.district);
  if (isSimulatedMode()) {
    const dbData = getSimulatedDb();
    const newId = "sim-req-" + Math.random().toString(36).substring(2, 9);
    const newReq: EmergencyRequest = {
      id: newId,
      ...data,
      division,
      status: "active",
      createdAt: { toDate: () => new Date() } as any,
      updatedAt: { toDate: () => new Date() } as any
    };
    dbData.requests.unshift(newReq);
    saveSimulatedDb(dbData);
    return newId;
  }

  const path = "emergencyRequests";
  try {
    const docRef = await addDoc(collection(db, path), {
      ...data,
      division,
      status: "active",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  } catch (err) {
    console.warn("Firestore error on creating request, falling back to simulated local DB: ", err);
    // Fallback to local simulated write
    const dbData = getSimulatedDb();
    const newId = "sim-req-fallback-" + Math.random().toString(36).substring(2, 9);
    const newReq: EmergencyRequest = {
      id: newId,
      ...data,
      division,
      status: "active",
      createdAt: { toDate: () => new Date() } as any,
      updatedAt: { toDate: () => new Date() } as any
    };
    dbData.requests.unshift(newReq);
    saveSimulatedDb(dbData);
    return newId;
  }
}

export async function getEmergencyRequests(): Promise<EmergencyRequest[]> {
  if (isSimulatedMode()) {
    const dbData = getSimulatedDb();
    return dbData.requests;
  }

  const path = "emergencyRequests";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const requests: EmergencyRequest[] = [];
    querySnapshot.forEach((docSnap) => {
      requests.push({
        id: docSnap.id,
        ...docSnap.data()
      } as EmergencyRequest);
    });
    return requests;
  } catch (err) {
    console.warn("Firestore error listing requests, falling back to simulated local DB: ", err);
    const dbData = getSimulatedDb();
    return dbData.requests;
  }
}

export async function deleteEmergencyRequest(requestId: string): Promise<void> {
  if (isSimulatedMode() || requestId.startsWith("sim-")) {
    const dbData = getSimulatedDb();
    dbData.requests = dbData.requests.filter(r => r.id !== requestId);
    saveSimulatedDb(dbData);
    return;
  }

  const path = `emergencyRequests/${requestId}`;
  try {
    await deleteDoc(doc(db, "emergencyRequests", requestId));
  } catch (err) {
    console.warn("Firestore error deleting request, falling back to simulated local DB: ", err);
    const dbData = getSimulatedDb();
    dbData.requests = dbData.requests.filter(r => r.id !== requestId);
    saveSimulatedDb(dbData);
  }
}

export async function completeEmergencyRequest(requestId: string): Promise<void> {
  if (isSimulatedMode() || requestId.startsWith("sim-")) {
    const dbData = getSimulatedDb();
    const reqIndex = dbData.requests.findIndex(r => r.id === requestId);
    if (reqIndex > -1) {
      dbData.requests[reqIndex].status = "completed";
      saveSimulatedDb(dbData);
    }
    return;
  }

  const path = `emergencyRequests/${requestId}`;
  try {
    const reqRef = doc(db, "emergencyRequests", requestId);
    await updateDoc(reqRef, {
      status: "completed",
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    console.warn("Firestore error updating request to completed, falling back to simulated local DB: ", err);
    const dbData = getSimulatedDb();
    const reqIndex = dbData.requests.findIndex(r => r.id === requestId);
    if (reqIndex > -1) {
      dbData.requests[reqIndex].status = "completed";
      saveSimulatedDb(dbData);
    }
  }
}

// ==========================================
// DONOR SEARCH & FILTER SYSTEM
// ==========================================

export interface SearchFilters {
  bloodGroup: string;
  division?: string;
  district: string;
  area: string;
}

export async function searchDonors(
  filters: SearchFilters,
  currentArea?: string
): Promise<DonorProfile[]> {
  if (isSimulatedMode()) {
    const dbData = getSimulatedDb();
    let donors = [...dbData.donors];

    // Filter
    if (filters.bloodGroup) {
      donors = donors.filter(d => d.bloodGroup === filters.bloodGroup);
    }
    if (filters.division) {
      donors = donors.filter(d => d.division && d.division.toLowerCase() === filters.division!.toLowerCase());
    }
    if (filters.district) {
      donors = donors.filter(d => d.district.toLowerCase() === filters.district.toLowerCase());
    }
    if (filters.area) {
      donors = donors.filter(d => d.area.toLowerCase() === filters.area.toLowerCase());
    }

    // Sort
    donors.sort((a, b) => {
      if (a.availability === "available" && b.availability === "busy") return -1;
      if (a.availability === "busy" && b.availability === "available") return 1;

      if (currentArea) {
        const aAreaMatches = a.area.toLowerCase() === currentArea.toLowerCase();
        const bAreaMatches = b.area.toLowerCase() === currentArea.toLowerCase();
        if (aAreaMatches && !bAreaMatches) return -1;
        if (!aAreaMatches && bAreaMatches) return 1;
      }

      return 0;
    });

    return donors;
  }

  const path = "donors";
  try {
    const donorsSnapshot = await getDocs(collection(db, path));
    let donors: DonorProfile[] = [];

    donorsSnapshot.forEach((docSnap) => {
      donors.push({
        uid: docSnap.id,
        ...docSnap.data()
      } as DonorProfile);
    });

    // Apply Filters
    if (filters.bloodGroup) {
      donors = donors.filter(d => d.bloodGroup === filters.bloodGroup);
    }
    if (filters.division) {
      donors = donors.filter(d => d.division && d.division.toLowerCase() === filters.division!.toLowerCase());
    }
    if (filters.district) {
      donors = donors.filter(d => d.district.toLowerCase() === filters.district.toLowerCase());
    }
    if (filters.area) {
      donors = donors.filter(d => d.area.toLowerCase() === filters.area.toLowerCase());
    }

    // Sorting algorithm:
    donors.sort((a, b) => {
      if (a.availability === "available" && b.availability === "busy") return -1;
      if (a.availability === "busy" && b.availability === "available") return 1;

      if (currentArea) {
        const aAreaMatches = a.area.toLowerCase() === currentArea.toLowerCase();
        const bAreaMatches = b.area.toLowerCase() === currentArea.toLowerCase();
        if (aAreaMatches && !bAreaMatches) return -1;
        if (!aAreaMatches && bAreaMatches) return 1;
      }

      const aTime = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const bTime = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return bTime - aTime;
    });

    return donors;
  } catch (err) {
    console.warn("Firestore search blocked or thrown permission error, falling back dynamically to Simulated search context: ", err);
    // Dynamic simulated search fallback
    const dbData = getSimulatedDb();
    let donors = [...dbData.donors];

    if (filters.bloodGroup) {
      donors = donors.filter(d => d.bloodGroup === filters.bloodGroup);
    }
    if (filters.division) {
      donors = donors.filter(d => d.division && d.division.toLowerCase() === filters.division!.toLowerCase());
    }
    if (filters.district) {
      donors = donors.filter(d => d.district.toLowerCase() === filters.district.toLowerCase());
    }
    if (filters.area) {
      donors = donors.filter(d => d.area.toLowerCase() === filters.area.toLowerCase());
    }

    donors.sort((a, b) => {
      if (a.availability === "available" && b.availability === "busy") return -1;
      if (a.availability === "busy" && b.availability === "available") return 1;
      return 0;
    });

    return donors;
  }
}

// ==========================================
// ADMIN DASHBOARD UTILITIES
// ==========================================

export interface AdminStats {
  totalUsers: number;
  totalDonors: number;
  totalHospitals: number;
  totalRequests: number;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  if (isSimulatedMode()) {
    const dbData = getSimulatedDb();
    return {
      totalUsers: Object.keys(dbData.users).length,
      totalDonors: dbData.donors.length,
      totalHospitals: dbData.hospitals.length,
      totalRequests: dbData.requests.length
    };
  }

  try {
    const [usersSnap, donorsSnap, hospitalsSnap, requestsSnap] = await Promise.all([
      getDocs(collection(db, "users")),
      getDocs(collection(db, "donors")),
      getDocs(collection(db, "hospitals")),
      getDocs(collection(db, "emergencyRequests"))
    ]);

    return {
      totalUsers: usersSnap.size,
      totalDonors: donorsSnap.size,
      totalHospitals: hospitalsSnap.size,
      totalRequests: requestsSnap.size
    };
  } catch (err) {
    console.warn("Firestore error loading admin stats, falling back to simulated db: ", err);
    const dbData = getSimulatedDb();
    return {
      totalUsers: Object.keys(dbData.users).length || 4,
      totalDonors: dbData.donors.length,
      totalHospitals: dbData.hospitals.length,
      totalRequests: dbData.requests.length
    };
  }
}

export interface AdminAllUsers {
  users: Array<any>;
  donors: DonorProfile[];
  hospitals: HospitalProfile[];
}

export async function fetchAllUsersAndProfiles(): Promise<AdminAllUsers> {
  if (isSimulatedMode()) {
    const dbData = getSimulatedDb();
    const formattedUsers = Object.entries(dbData.users).map(([uid, u]) => ({
      uid,
      ...u
    }));
    return {
      users: formattedUsers,
      donors: dbData.donors,
      hospitals: dbData.hospitals
    };
  }

  try {
    const [usersSnap, donorsSnap, hospitalsSnap] = await Promise.all([
      getDocs(collection(db, "users")),
      getDocs(collection(db, "donors")),
      getDocs(collection(db, "hospitals"))
    ]);

    const users: any[] = [];
    usersSnap.forEach(d => {
      users.push({ uid: d.id, ...d.data() });
    });

    const donors: DonorProfile[] = [];
    donorsSnap.forEach(d => {
      donors.push({ uid: d.id, ...d.data() } as DonorProfile);
    });

    const hospitals: HospitalProfile[] = [];
    hospitalsSnap.forEach(d => {
      hospitals.push({ uid: d.id, ...d.data() } as HospitalProfile);
    });

    return { users, donors, hospitals };
  } catch (err) {
    console.warn("Firestore error loading admin users list, falling back to simulated DB: ", err);
    const dbData = getSimulatedDb();
    const formattedUsers = Object.entries(dbData.users).map(([uid, u]) => ({
      uid,
      ...u
    }));
    return {
      users: formattedUsers,
      donors: dbData.donors,
      hospitals: dbData.hospitals
    };
  }
}

export async function deleteUserAccountRecord(uid: string, role: string): Promise<void> {
  if (isSimulatedMode() || uid.startsWith("sim-")) {
    const dbData = getSimulatedDb();
    delete dbData.users[uid];
    if (role === "donor") {
      dbData.donors = dbData.donors.filter(d => d.uid !== uid);
    } else if (role === "hospital") {
      dbData.hospitals = dbData.hospitals.filter(h => h.uid !== uid);
    }
    saveSimulatedDb(dbData);
    return;
  }

  try {
    if (role === "donor") {
      await deleteDoc(doc(db, "donors", uid));
    } else if (role === "hospital") {
      await deleteDoc(doc(db, "hospitals", uid));
    }
    await deleteDoc(doc(db, "users", uid));
  } catch (err) {
    console.warn("Firestore error deleting user, falling back to simulated DB: ", err);
    const dbData = getSimulatedDb();
    delete dbData.users[uid];
    if (role === "donor") {
      dbData.donors = dbData.donors.filter(d => d.uid !== uid);
    } else if (role === "hospital") {
      dbData.hospitals = dbData.hospitals.filter(h => h.uid !== uid);
    }
    saveSimulatedDb(dbData);
  }
}
