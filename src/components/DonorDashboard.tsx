import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getEmergencyRequests, completeEmergencyRequest } from "../lib/dataService";
import { EmergencyRequest, DISTRICTS_DATA, BLOOD_GROUPS, BANGLADESH_GEOGRAPHY, findDivisionForDistrict } from "../types";
import {
  User, CheckCircle, AlertCircle, MapPin, Phone, LogOut, Calendar, 
  Settings, Clock, Sparkles, Heart, Activity
} from "lucide-react";

export const DonorDashboard: React.FC = () => {
  const {
    donorProfile,
    signOutUser,
    updateDonorAvailability,
    updateDonorProfile
  } = useAuth();

  const [activeRequests, setActiveRequests] = useState<EmergencyRequest[]>([]);
  const [loadingReqs, setLoadingReqs] = useState(true);
  const [editing, setEditing] = useState(false);
  
  // Profile Form States
  const [fullName, setFullName] = useState(donorProfile?.fullName || "");
  const [bloodGroup, setBloodGroup] = useState(donorProfile?.bloodGroup || "");
  const [phoneNumber, setPhoneNumber] = useState(donorProfile?.phoneNumber || "");
  const [division, setDivision] = useState(donorProfile ? findDivisionForDistrict(donorProfile.district) : "");
  const [district, setDistrict] = useState(donorProfile?.district || "");
  const [area, setArea] = useState(donorProfile?.area || "");
  const [lastDonationDate, setLastDonationDate] = useState(donorProfile?.lastDonationDate || "");

  // Local state for donation history tracker
  const [donations, setDonations] = useState<string[]>([]);
  const [newDonationDate, setNewDonationDate] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Sync state if donorProfile changed
  useEffect(() => {
    if (donorProfile) {
      setFullName(donorProfile.fullName);
      setBloodGroup(donorProfile.bloodGroup);
      setPhoneNumber(donorProfile.phoneNumber);
      setDivision(findDivisionForDistrict(donorProfile.district));
      setDistrict(donorProfile.district);
      setArea(donorProfile.area);
      setLastDonationDate(donorProfile.lastDonationDate);
      
      // Seed initial donation dates list if they have a last donation date
      if (donorProfile.lastDonationDate && donations.length === 0) {
        setDonations([donorProfile.lastDonationDate]);
      }
    }
  }, [donorProfile]);

  // Load matching blood requests
  useEffect(() => {
    async function loadRequests() {
      setLoadingReqs(true);
      try {
        const list = await getEmergencyRequests();
        // Show active requests matching donor's blood group
        if (donorProfile) {
          const matched = list.filter(
            (r) => r.status === "active" && r.bloodGroup === donorProfile.bloodGroup
          );
          setActiveRequests(matched);
        }
      } catch (err) {
        console.error("Error loading matches: ", err);
      } finally {
        setLoadingReqs(false);
      }
    }
    loadRequests();
  }, [donorProfile]);

  const handleUpdateAvailability = async (status: "available" | "busy") => {
    try {
      await updateDonorAvailability(status);
      setSuccessMsg(`Status updated to ${status}!`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setSuccessMsg("");
    try {
      await updateDonorProfile({
        fullName,
        bloodGroup,
        phoneNumber,
        division: findDivisionForDistrict(district),
        district,
        area,
        lastDonationDate
      });
      setEditing(false);
      setSuccessMsg("Profile saved successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingProfile(false);
    }
  };

  // Add donation تاریخ record
  const handleAddDonation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDonationDate) return;
    
    const updated = [newDonationDate, ...donations].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    setDonations(updated);
    setLastDonationDate(newDonationDate);
    
    // Save to Firestore
    updateDonorProfile({
      lastDonationDate: newDonationDate
    });

    setNewDonationDate("");
    setSuccessMsg("Donation logged! Profile updated.");
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const districtsForDivision = division ? Object.keys(BANGLADESH_GEOGRAPHY[division] || {}) : [];
  const selectedDistrictAreas = district ? DISTRICTS_DATA[district] || [] : [];
  const isAvailable = donorProfile?.availability === "available";

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-r from-red-650 via-red-600 to-rose-600 rounded-3xl p-6 md:p-8 text-white shadow-lg mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-5 opacity-10">
          <Heart className="w-48 h-48 stroke-1 fill-white" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-2xl font-black border border-white/20">
              {donorProfile?.bloodGroup || "O+"}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
                Welcome, {donorProfile?.fullName}!
              </h1>
              <p className="text-red-100 text-sm mt-1 flex items-center gap-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5" /> {donorProfile?.area}, {donorProfile?.district}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Availability Toggle button */}
            <div className="bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleUpdateAvailability("available")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isAvailable
                    ? "bg-emerald-500 text-white shadow-md"
                    : "text-white/80 hover:bg-white/5"
                }`}
              >
                Available
              </button>
              <button
                type="button"
                onClick={() => handleUpdateAvailability("busy")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  !isAvailable
                    ? "bg-amber-500 text-white shadow-md"
                    : "text-white/80 hover:bg-white/5"
                }`}
              >
                Busy
              </button>
            </div>

            <button
              onClick={signOutUser}
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-semibold text-xs px-4 py-2.5 rounded-2xl transition flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl font-medium flex items-center gap-2 text-sm shadow-sm">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {/* DASH BOARD CORE BENTO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: MATCHED OFFERS */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 md:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-red-600" />
                  Matching Blood Requests
                </h2>
                <p className="text-slate-500 text-xs mt-0.5">
                  Emergency queries matching group{" "}
                  <span className="font-extrabold text-red-650 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">
                    {donorProfile?.bloodGroup}
                  </span>
                </p>
              </div>
              <span className="bg-red-50 text-red-700 font-semibold text-xs px-2.5 py-1 rounded-full border border-red-100">
                {activeRequests.length} matching
              </span>
            </div>

            {loadingReqs ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-20 bg-slate-50 border border-slate-100 rounded-xl"></div>
                <div className="h-20 bg-slate-50 border border-slate-100 rounded-xl"></div>
              </div>
            ) : activeRequests.length === 0 ? (
              <div className="p-10 border border-dashed border-slate-100 rounded-xl text-center text-slate-500 flex flex-col items-center gap-3">
                <Clock className="w-10 h-10 text-slate-350 stroke-1" />
                <div>
                  <p className="font-semibold text-slate-700 text-sm">No active calls right now</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    No matching requests found in Firestore. Relax, you will be notified when someone needs your blood group nearby!
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {activeRequests.map((req) => {
                  const isAreaMatch =
                    req.area.toLowerCase() === donorProfile?.area.toLowerCase() &&
                    req.district.toLowerCase() === donorProfile?.district.toLowerCase();

                  return (
                    <div
                      key={req.id}
                      className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                        isAreaMatch
                          ? "bg-red-50/50 border-red-200"
                          : "bg-slate-50/50 border-slate-100 hover:border-slate-200"
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="bg-red-600 text-white text-xs font-black px-2 py-0.5 rounded">
                            {req.bloodGroup} Needed
                          </span>
                          <span className="text-slate-800 font-bold text-sm">
                            {req.hospitalName}
                          </span>
                          {isAreaMatch && (
                            <span className="bg-red-100 text-red-700 font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5" /> High Urgency (Host Area)
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-2 font-medium">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {req.area}, {req.district}
                          </span>
                          <span className="text-slate-400">|</span>
                          <span>Contact: {req.contactNumber}</span>
                        </div>

                        {req.notes && (
                          <p className="text-xs text-slate-600 font-medium bg-white/70 border border-slate-100 rounded-lg p-2.5 mt-2 italic">
                            "{req.notes}"
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2 justify-end">
                        <a
                          href={`tel:${req.contactNumber}`}
                          className="bg-red-605 text-white bg-red-600 hover:bg-red-700 font-bold text-xs px-4 py-2 rounded-xl text-center shadow-sm flex items-center justify-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Respond
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* DONATION TIMER / LOGGER */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 md:p-8">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-red-600" />
              Donation History Log
            </h2>
            <p className="text-slate-500 text-xs mt-0.5">
              Keep a record of your donation milestones. It helps us track your next safe date.
            </p>

            <form onSubmit={handleAddDonation} className="flex gap-3 mt-4 items-end flex-wrap sm:flex-nowrap">
              <div className="w-full sm:w-auto flex-1">
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Date of Donation
                </label>
                <input
                  type="date"
                  required
                  value={newDonationDate}
                  onChange={(e) => setNewDonationDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-3 rounded-xl transition"
              >
                Log New Donation
              </button>
            </form>

            <div className="mt-6 border-t border-slate-50 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Historic logs</h3>
              {donations.length === 0 ? (
                <p className="text-slate-400 text-xs italic">No historical donations logged yet. Use the field to log your milestone!</p>
              ) : (
                <div className="space-y-2.5">
                  {donations.map((date, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        <span className="font-bold text-slate-700">Blood Donation Completed</span>
                      </div>
                      <span className="font-mono text-slate-500 bg-white border border-slate-100 px-2.5 py-1 rounded-lg">
                        {date}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PROFILE STATS & SETTINGS */}
        <div className="space-y-8">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 md:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-slate-500" />
                Donor Settings
              </h2>
              <button
                onClick={() => setEditing(!editing)}
                className="text-xs font-bold text-red-600 hover:text-red-700"
              >
                {editing ? "Cancel" : "Edit Profile"}
              </button>
            </div>

            {/* ERROR / SUCCESS FEEDBACK */}
            {editing ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase">Blood Group</label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    >
                      {BLOOD_GROUPS.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase">Division</label>
                    <select
                      value={division}
                      onChange={(e) => {
                        setDivision(e.target.value);
                        setDistrict("");
                        setArea("");
                      }}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                    >
                      <option value="">Select Division</option>
                      {Object.keys(BANGLADESH_GEOGRAPHY).map((div) => (
                        <option key={div} value={div}>{div}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase">District</label>
                    <select
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        setArea("");
                      }}
                      disabled={!division}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 disabled:opacity-50"
                    >
                      <option value="">Select District</option>
                      {districtsForDivision.map((dist) => (
                        <option key={dist} value={dist}>{dist}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase">Area / Upazila</label>
                    <select
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      disabled={!district}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 disabled:opacity-50"
                    >
                      <option value="">Select Upazila / Area</option>
                      {selectedDistrictAreas.map((ar) => (
                        <option key={ar} value={ar}>{ar}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 uppercase">Last Donation Date</label>
                  <input
                    type="date"
                    value={lastDonationDate}
                    onChange={(e) => setLastDonationDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-3 rounded-xl transition shadow-sm disabled:opacity-50"
                >
                  {savingProfile ? "Saving..." : "Save Profile Details"}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                {/* Visual info displays */}
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Registered Email</div>
                  <div className="text-sm font-bold text-slate-800 mt-0.5">{donorProfile?.email}</div>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Contact Number</div>
                  <div className="text-sm font-bold text-slate-800 mt-0.5">{donorProfile?.phoneNumber}</div>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Base Location</div>
                  <div className="text-sm font-bold text-slate-800 mt-0.5">
                    {donorProfile?.area}, {donorProfile?.district}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Availability Status</div>
                  <div className="text-sm font-bold text-slate-800 mt-1 flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${isAvailable ? "bg-emerald-500" : "bg-amber-500"}`} />
                    {isAvailable ? "Available to Donate" : "Temporarily Busy"}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Last Donation Date</div>
                  <div className="text-sm font-bold text-slate-800 mt-0.5">
                    {donorProfile?.lastDonationDate || "No history logged yet"}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
