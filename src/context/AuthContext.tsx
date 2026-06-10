import React, { createContext, useContext, useState, useEffect } from "react";
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "../firebase/config";
import { UserRole, UserDoc, DonorProfile, HospitalProfile, findDivisionForDistrict } from "../types";
import { getSimulatedDb, saveSimulatedDb } from "../lib/simDatabase";

interface AuthContextType {
  user: FirebaseUser | null;
  userRole: UserRole | null;
  donorProfile: DonorProfile | null;
  hospitalProfile: HospitalProfile | null;
  patientProfile: any | null;
  loading: boolean;
  error: string | null;
  signUpAsDonor: (email: string, password: string, fullName: string, bloodGroup: string, phoneNumber: string, district: string, area: string) => Promise<void>;
  signUpAsHospital: (email: string, password: string, hospitalName: string, contactPerson: string, phoneNumber: string, district: string, area: string, address: string) => Promise<void>;
  signUpAsPatient: (email: string, password: string, fullName: string, phoneNumber: string, district: string, area: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateDonorAvailability: (status: "available" | "busy") => Promise<void>;
  updateDonorProfile: (data: Partial<DonorProfile>) => Promise<void>;
  updateHospitalProfile: (data: Partial<HospitalProfile>) => Promise<void>;
  refreshProfiles: () => Promise<void>;
  startSimulatedSession: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [donorProfile, setDonorProfile] = useState<DonorProfile | null>(null);
  const [hospitalProfile, setHospitalProfile] = useState<HospitalProfile | null>(null);
  const [patientProfile, setPatientProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch roles and profiles from Firestore
  const fetchUserProfile = async (uid: string) => {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.data() as UserDoc;
        setUserRole(userData.role);

        if (userData.role === "donor") {
          const donorRef = doc(db, "donors", uid);
          const donorSnap = await getDoc(donorRef);
          if (donorSnap.exists()) {
            setDonorProfile({ uid, ...donorSnap.data() } as DonorProfile);
          }
        } else if (userData.role === "hospital") {
          const hospRef = doc(db, "hospitals", uid);
          const hospSnap = await getDoc(hospRef);
          if (hospSnap.exists()) {
            setHospitalProfile({ uid, ...hospSnap.data() } as HospitalProfile);
          }
        } else if (userData.role === "patient") {
          setPatientProfile({
            uid,
            fullName: userData.fullName || "Patient Member",
            email: userData.email,
            phoneNumber: userData.phoneNumber || "",
            district: userData.district || "",
            area: userData.area || "",
            createdAt: userData.createdAt
          });
        }
      } else {
        // Look up if user is admin
        const adminRef = doc(db, "admins", uid);
        const adminSnap = await getDoc(adminRef);
        if (adminSnap.exists()) {
          setUserRole("admin");
        } else {
          setUserRole(null);
        }
      }
    } catch (err) {
      console.error("Error loading user profiles: ", err);
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }
  };

  const refreshProfiles = async () => {
    if (user) {
      if (user.uid.startsWith("sim-")) {
        // Restore/refresh from local simulated store
        const dbData = getSimulatedDb();
        if (userRole === "donor") {
          const profile = dbData.donors.find(d => d.uid === user.uid);
          if (profile) setDonorProfile(profile);
        } else if (userRole === "hospital") {
          const profile = dbData.hospitals.find(h => h.uid === user.uid);
          if (profile) setHospitalProfile(profile);
        } else if (userRole === "patient") {
          const profile = dbData.users[user.uid];
          if (profile) {
            setPatientProfile({
              uid: user.uid,
              fullName: (profile as any).fullName || "Patient Member",
              email: profile.email,
              phoneNumber: (profile as any).phoneNumber || "",
              district: (profile as any).district || "",
              area: (profile as any).area || ""
            });
          }
        }
      } else {
        await fetchUserProfile(user.uid);
      }
    }
  };

  // Launch a fully functional simulated 1-click bypass login
  const startSimulatedSession = (role: UserRole) => {
    setLoading(true);
    setError(null);
    const uid = `sim-${role}-1`;
    const email = `${role}@gmail.com`;
    
    const dbData = getSimulatedDb();
    
    // Save session in localStorage for preservation on reload
    const session = { uid, email, role };
    localStorage.setItem("bloodlife_session", JSON.stringify(session));
    
    setUser({ uid, email } as any);
    setUserRole(role);
    
    if (role === "donor") {
      const p = dbData.donors.find(d => d.uid === uid) || {
        uid,
        fullName: "Kamrul Hasan",
        email,
        bloodGroup: "O+",
        phoneNumber: "01712345601",
        district: "Dhaka",
        area: "Dhanmondi",
        availability: "available" as const,
        lastDonationDate: "2026-03-12"
      };
      setDonorProfile(p as DonorProfile);
      setHospitalProfile(null);
      setPatientProfile(null);
    } else if (role === "hospital") {
      const p = dbData.hospitals.find(h => h.uid === uid) || {
        uid,
        hospitalName: "Dhaka Medical College Hospital",
        contactPerson: "Dr. Munir Ahmed",
        phoneNumber: "01912345678",
        district: "Dhaka",
        area: "Ramna",
        address: "Secretariat Road, Ramna, Dhaka"
      };
      setHospitalProfile(p as HospitalProfile);
      setDonorProfile(null);
      setPatientProfile(null);
    } else if (role === "patient") {
      const p = {
        uid,
        fullName: "Anisur Rahman",
        email,
        phoneNumber: "01811223344",
        district: "Dhaka",
        area: "Mirpur"
      };
      setPatientProfile(p);
      setDonorProfile(null);
      setHospitalProfile(null);
    } else {
      setDonorProfile(null);
      setHospitalProfile(null);
      setPatientProfile(null);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    // Initializer to check for sessions
    const checkStateAndSession = async () => {
      setLoading(true);
      
      // 1. Check if simulated bypass session is active
      const savedSession = localStorage.getItem("bloodlife_session");
      if (savedSession) {
        try {
          const session = JSON.parse(savedSession);
          const dbData = getSimulatedDb();
          
          setUser({ uid: session.uid, email: session.email } as any);
          setUserRole(session.role);
          
          if (session.role === "donor") {
            const p = dbData.donors.find(d => d.uid === session.uid) || {
              uid: session.uid,
              fullName: "Kamrul Hasan",
              email: session.email,
              bloodGroup: "O+",
              phoneNumber: "01712345601",
              district: "Dhaka",
              area: "Dhanmondi",
              availability: "available" as const,
              lastDonationDate: "2026-03-12"
            };
            setDonorProfile(p as DonorProfile);
          } else if (session.role === "hospital") {
            const p = dbData.hospitals.find(h => h.uid === session.uid) || {
              uid: session.uid,
              hospitalName: "Dhaka Medical College Hospital",
              contactPerson: "Dr. Munir Ahmed",
              phoneNumber: "01912345678",
              district: "Dhaka",
              area: "Ramna",
              address: "Secretariat Road, Ramna, Dhaka"
            };
            setHospitalProfile(p as HospitalProfile);
          } else if (session.role === "patient") {
            const p = {
              uid: session.uid,
              fullName: "Anisur Rahman",
              email: session.email,
              phoneNumber: "01811223344",
              district: "Dhaka",
              area: "Mirpur"
            };
            setPatientProfile(p);
          }
          
          setLoading(false);
          return;
        } catch (e) {
          console.error("Error setting simulated session: ", e);
        }
      }

      // 2. Fallback to default firebase auth handler check
      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        setLoading(true);
        setError(null);
        if (currentUser) {
          setUser(currentUser);
          await fetchUserProfile(currentUser.uid);
        } else {
          // Double-check no simulated sessions are currently running
          if (!localStorage.getItem("bloodlife_session")) {
            setUser(null);
            setUserRole(null);
            setDonorProfile(null);
            setHospitalProfile(null);
            setPatientProfile(null);
          }
        }
        setLoading(false);
      });
      return unsubscribe;
    };

    let unsub: any;
    checkStateAndSession().then(u => { unsub = u; });

    return () => {
      if (unsub) unsub();
    };
  }, []);

  // REGISTER AS DONOR
  const signUpAsDonor = async (
    email: string,
    password: string,
    fullName: string,
    bloodGroup: string,
    phoneNumber: string,
    district: string,
    area: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = credential.user.uid;

      // 1. Create User role in users collection
      const userRef = doc(db, "users", uid);
      await setDoc(userRef, {
        email,
        role: "donor",
        createdAt: serverTimestamp()
      });

      // 2. Create Donor profile
      const donorRef = doc(db, "donors", uid);
      await setDoc(donorRef, {
        fullName,
        email,
        bloodGroup,
        phoneNumber,
        division: findDivisionForDistrict(district),
        district,
        area,
        availability: "available",
        lastDonationDate: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      // Update state
      setUser(credential.user);
      setUserRole("donor");
      await fetchUserProfile(uid);
    } catch (err: any) {
      console.warn("Firebase email auth blocked or failed, moving to local simulated fallback profile: ", err);
      
      const dbData = getSimulatedDb();
      const uid = "sim-donor-" + Math.random().toString(36).substring(2, 9);
      
      dbData.users[uid] = { uid, email, role: "donor", createdAt: new Date().toISOString() };
      const newDonor: DonorProfile = {
        uid,
        fullName,
        email,
        bloodGroup,
        phoneNumber,
        division: findDivisionForDistrict(district),
        district,
        area,
        availability: "available" as const,
        lastDonationDate: "",
        createdAt: { toDate: () => new Date() } as any,
        updatedAt: { toDate: () => new Date() } as any
      };
      
      dbData.donors.push(newDonor);
      saveSimulatedDb(dbData);

      const session = { uid, email, role: "donor" as UserRole };
      localStorage.setItem("bloodlife_session", JSON.stringify(session));
      
      setUser({ uid, email } as any);
      setUserRole("donor");
      setDonorProfile(newDonor);
    } finally {
      setLoading(false);
    }
  };

  // REGISTER AS HOSPITAL
  const signUpAsHospital = async (
    email: string,
    password: string,
    hospitalName: string,
    contactPerson: string,
    phoneNumber: string,
    district: string,
    area: string,
    address: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = credential.user.uid;

      // 1. Create user document
      const userRef = doc(db, "users", uid);
      await setDoc(userRef, {
        email,
        role: "hospital",
        createdAt: serverTimestamp()
      });

      // 2. Create Hospital document
      const hospRef = doc(db, "hospitals", uid);
      await setDoc(hospRef, {
        hospitalName,
        contactPerson,
        phoneNumber,
        division: findDivisionForDistrict(district),
        district,
        area,
        address,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setUser(credential.user);
      setUserRole("hospital");
      await fetchUserProfile(uid);
    } catch (err: any) {
      console.warn("Firebase registration failed, logging in as simulated hospital: ", err);

      const dbData = getSimulatedDb();
      const uid = "sim-hosp-" + Math.random().toString(36).substring(2, 9);
      
      dbData.users[uid] = { uid, email, role: "hospital", createdAt: new Date().toISOString() };
      const newHosp: HospitalProfile = {
        uid,
        hospitalName,
        contactPerson,
        phoneNumber,
        division: findDivisionForDistrict(district),
        district,
        area,
        address,
        createdAt: { toDate: () => new Date() } as any,
        updatedAt: { toDate: () => new Date() } as any
      };

      dbData.hospitals.push(newHosp);
      saveSimulatedDb(dbData);

      const session = { uid, email, role: "hospital" as UserRole };
      localStorage.setItem("bloodlife_session", JSON.stringify(session));

      setUser({ uid, email } as any);
      setUserRole("hospital");
      setHospitalProfile(newHosp);
    } finally {
      setLoading(false);
    }
  };

  // REGISTER AS PATIENT
  const signUpAsPatient = async (
    email: string,
    password: string,
    fullName: string,
    phoneNumber: string,
    district: string,
    area: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = credential.user.uid;

      const userRef = doc(db, "users", uid);
      await setDoc(userRef, {
        email,
        fullName,
        phoneNumber,
        division: findDivisionForDistrict(district),
        district,
        area,
        role: "patient",
        createdAt: serverTimestamp()
      });

      setUser(credential.user);
      setUserRole("patient");
      await fetchUserProfile(uid);
    } catch (err: any) {
      console.warn("Firebase registration failed, activating simulated patient: ", err);

      const dbData = getSimulatedDb();
      const uid = "sim-pat-" + Math.random().toString(36).substring(2, 9);

      const newPat = {
        uid,
        email,
        role: "patient" as UserRole,
        fullName,
        phoneNumber,
        district,
        area,
        createdAt: new Date().toISOString()
      };
      dbData.users[uid] = newPat;
      saveSimulatedDb(dbData);

      const session = { uid, email, role: "patient" as UserRole };
      localStorage.setItem("bloodlife_session", JSON.stringify(session));

      setUser({ uid, email } as any);
      setUserRole("patient");
      setPatientProfile(newPat);
    } finally {
      setLoading(false);
    }
  };

  // SIGN IN
  const signIn = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      localStorage.removeItem("bloodlife_session"); // clean simulated session
      setUser(credential.user);
      await fetchUserProfile(credential.user.uid);
    } catch (err: any) {
      console.warn("Unable to complete Firebase sign-in, searching local simulated database: ", err);

      const dbData = getSimulatedDb();
      const trimmedEmail = email.trim().toLowerCase();
      
      // Look up if user exists in the simulated DB
      const matchedUser = Object.values(dbData.users || {}).find(
        (u: any) => u && u.email && u.email.toLowerCase() === trimmedEmail
      );

      if (!matchedUser) {
        throw new Error("No account found with this email. Please register first or use a valid existing account.");
      }

      const matchedUid = matchedUser.uid;
      const matchedRole = matchedUser.role;

      const session = { uid: matchedUid, email: matchedUser.email, role: matchedRole };
      localStorage.setItem("bloodlife_session", JSON.stringify(session));

      setUser({ uid: matchedUid, email: matchedUser.email } as any);
      setUserRole(matchedRole);

      if (matchedRole === "donor") {
        setDonorProfile(dbData.donors.find(d => d.uid === matchedUid) || null);
        setHospitalProfile(null);
        setPatientProfile(null);
      } else if (matchedRole === "hospital") {
        setHospitalProfile(dbData.hospitals.find(h => h.uid === matchedUid) || null);
        setDonorProfile(null);
        setPatientProfile(null);
      } else if (matchedRole === "patient") {
        const uDoc = (dbData.users[matchedUid] as any) || {};
        setPatientProfile({
          uid: matchedUid,
          fullName: uDoc.fullName || "Anisur Rahman",
          email: matchedUser.email,
          phoneNumber: uDoc.phoneNumber || "",
          district: uDoc.district || "",
          area: uDoc.area || ""
        });
        setDonorProfile(null);
        setHospitalProfile(null);
      } else {
        setDonorProfile(null);
        setHospitalProfile(null);
        setPatientProfile(null);
      }
    } finally {
      setLoading(false);
    }
  };

  // SIGN OUT
  const signOutUser = async () => {
    setLoading(true);
    try {
      localStorage.removeItem("bloodlife_session");
      await firebaseSignOut(auth);
    } catch (err: any) {
      console.warn("Firebase signOut error", err);
    } finally {
      setUser(null);
      setUserRole(null);
      setDonorProfile(null);
      setHospitalProfile(null);
      setPatientProfile(null);
      setLoading(false);
    }
  };

  // UPDATE DONOR AVAILABILITY STATE (available / busy)
  const updateDonorAvailability = async (status: "available" | "busy") => {
    if (!user || userRole !== "donor" || !donorProfile) return;
    try {
      if (user.uid.startsWith("sim-")) {
        const dbData = getSimulatedDb();
        const donorIdx = dbData.donors.findIndex(d => d.uid === user.uid);
        if (donorIdx > -1) {
          dbData.donors[donorIdx].availability = status;
          saveSimulatedDb(dbData);
        }
        setDonorProfile(prev => prev ? { ...prev, availability: status, updatedAt: new Date() } : null);
        return;
      }

      const donorRef = doc(db, "donors", user.uid);
      await updateDoc(donorRef, {
        availability: status,
        updatedAt: serverTimestamp()
      });
      setDonorProfile(prev => prev ? { ...prev, availability: status, updatedAt: new Date() } : null);
    } catch (err) {
      console.warn("Falling back to local update for donor status availability", err);
      const dbData = getSimulatedDb();
      const donorIdx = dbData.donors.findIndex(d => d.uid === user.uid);
      if (donorIdx > -1) {
        dbData.donors[donorIdx].availability = status;
        saveSimulatedDb(dbData);
      }
      setDonorProfile(prev => prev ? { ...prev, availability: status, updatedAt: new Date() } : null);
    }
  };

  // UPDATE DONOR PROFILE
  const updateDonorProfile = async (data: Partial<DonorProfile>) => {
    if (!user || userRole !== "donor") return;
    try {
      if (user.uid.startsWith("sim-")) {
        const dbData = getSimulatedDb();
        const donorIdx = dbData.donors.findIndex(d => d.uid === user.uid);
        if (donorIdx > -1) {
          dbData.donors[donorIdx] = { ...dbData.donors[donorIdx], ...data };
          saveSimulatedDb(dbData);
        }
        setDonorProfile(prev => prev ? { ...prev, ...data, updatedAt: new Date() } : null);
        return;
      }

      const donorRef = doc(db, "donors", user.uid);
      const cleanData = { ...data };
      delete cleanData.uid;
      delete cleanData.email;
      delete cleanData.createdAt;

      const updatePayload = {
        ...cleanData,
        updatedAt: serverTimestamp()
      };

      await updateDoc(donorRef, updatePayload);
      setDonorProfile(prev => prev ? { ...prev, ...cleanData, updatedAt: new Date() } : null);
    } catch (err) {
      console.warn("Local update fallback for donor details: ", err);
      const dbData = getSimulatedDb();
      const donorIdx = dbData.donors.findIndex(d => d.uid === user.uid);
      if (donorIdx > -1) {
        dbData.donors[donorIdx] = { ...dbData.donors[donorIdx], ...data };
        saveSimulatedDb(dbData);
      }
      setDonorProfile(prev => prev ? { ...prev, ...data, updatedAt: new Date() } : null);
    }
  };

  // UPDATE HOSPITAL PROFILE
  const updateHospitalProfile = async (data: Partial<HospitalProfile>) => {
    if (!user || userRole !== "hospital") return;
    try {
      if (user.uid.startsWith("sim-")) {
        const dbData = getSimulatedDb();
        const hospIdx = dbData.hospitals.findIndex(h => h.uid === user.uid);
        if (hospIdx > -1) {
          dbData.hospitals[hospIdx] = { ...dbData.hospitals[hospIdx], ...data };
          saveSimulatedDb(dbData);
        }
        setHospitalProfile(prev => prev ? { ...prev, ...data, updatedAt: new Date() } : null);
        return;
      }

      const hospRef = doc(db, "hospitals", user.uid);
      const cleanData = { ...data };
      delete cleanData.uid;
      delete cleanData.createdAt;

      const updatePayload = {
        ...cleanData,
        updatedAt: serverTimestamp()
      };

      await updateDoc(hospRef, updatePayload);
      setHospitalProfile(prev => prev ? { ...prev, ...cleanData, updatedAt: new Date() } : null);
    } catch (err) {
      console.warn("Local update fallback for hospital profile: ", err);
      const dbData = getSimulatedDb();
      const hospIdx = dbData.hospitals.findIndex(h => h.uid === user.uid);
      if (hospIdx > -1) {
        dbData.hospitals[hospIdx] = { ...dbData.hospitals[hospIdx], ...data };
        saveSimulatedDb(dbData);
      }
      setHospitalProfile(prev => prev ? { ...prev, ...data, updatedAt: new Date() } : null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        donorProfile,
        hospitalProfile,
        patientProfile,
        loading,
        error,
        signUpAsDonor,
        signUpAsHospital,
        signUpAsPatient,
        signIn,
        signOutUser,
        updateDonorAvailability,
        updateDonorProfile,
        updateHospitalProfile,
        refreshProfiles,
        startSimulatedSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
