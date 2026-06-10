import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  createEmergencyRequest,
  getEmergencyRequests,
  completeEmergencyRequest,
  deleteEmergencyRequest
} from "../lib/dataService";
import { EmergencyRequest, DISTRICTS_DATA, BLOOD_GROUPS, BANGLADESH_GEOGRAPHY, findDivisionForDistrict } from "../types";
import { SearchDonorsTab } from "./SearchDonorsTab";
import { EmergencyMatchCard } from "./EmergencyMatchCard";
import {
  Plus, Hospital, MapPin, Phone, LogOut, CheckCircle, Trash2, 
  Settings, HeartHandshake, AlertTriangle, ListFilter, Sparkles
} from "lucide-react";

export const HospitalDashboard: React.FC = () => {
  const { hospitalProfile, signOutUser, updateHospitalProfile } = useAuth();
  
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loadingReqs, setLoadingReqs] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);

  // Match widget states
  const [activeMatch, setActiveMatch] = useState<{
    bloodGroup: string;
    district: string;
    area: string;
  } | null>(null);

  // New Request Form States
  const [bloodGroup, setBloodGroup] = useState("");
  const [division, setDivision] = useState(hospitalProfile ? findDivisionForDistrict(hospitalProfile.district) : "");
  const [district, setDistrict] = useState(hospitalProfile?.district || "");
  const [area, setArea] = useState(hospitalProfile?.area || "");
  const [contactNumber, setContactNumber] = useState(hospitalProfile?.phoneNumber || "");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Hospital settings update form states
  const [hospName, setHospName] = useState(hospitalProfile?.hospitalName || "");
  const [contactPerson, setContactPerson] = useState(hospitalProfile?.contactPerson || "");
  const [phone, setPhone] = useState(hospitalProfile?.phoneNumber || "");
  const [hospDivision, setHospDivision] = useState(hospitalProfile ? findDivisionForDistrict(hospitalProfile.district) : "");
  const [hospDistrict, setHospDistrict] = useState(hospitalProfile?.district || "");
  const [hospArea, setHospArea] = useState(hospitalProfile?.area || "");
  const [address, setAddress] = useState(hospitalProfile?.address || "");
  const [updatingProfile, setUpdatingProfile] = useState(false);

  const [activeTab, setActiveTab] = useState<"requests" | "search" | "settings">("requests");

  // Load created requests
  const loadHospitalRequests = async () => {
    if (!hospitalProfile) return;
    setLoadingReqs(true);
    try {
      const all = await getEmergencyRequests();
      // Filter by createdBy matching current uid
      const filtered = all.filter((r) => r.createdBy === hospitalProfile.uid);
      setRequests(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReqs(false);
    }
  };

  useEffect(() => {
    if (hospitalProfile) {
      loadHospitalRequests();
      // Sync form fields
      setHospName(hospitalProfile.hospitalName);
      setContactPerson(hospitalProfile.contactPerson);
      setPhone(hospitalProfile.phoneNumber);
      setHospDivision(findDivisionForDistrict(hospitalProfile.district));
      setHospDistrict(hospitalProfile.district);
      setHospArea(hospitalProfile.area);
      setAddress(hospitalProfile.address);

      // Pre-seed request coordinates to make submission effortless
      setDivision(findDivisionForDistrict(hospitalProfile.district));
      setDistrict(hospitalProfile.district);
      setArea(hospitalProfile.area);
      setContactNumber(hospitalProfile.phoneNumber);
    }
  }, [hospitalProfile]);

  const handleLaunchRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalProfile || !bloodGroup || !district || !area) return;
    setSubmitting(true);
    setSuccessMsg("");
    try {
      await createEmergencyRequest({
        bloodGroup,
        hospitalName: hospitalProfile.hospitalName,
        district,
        area,
        contactNumber,
        notes,
        createdBy: hospitalProfile.uid
      });

      // Show matches immediately!
      setActiveMatch({ bloodGroup, district, area });

      setBloodGroup("");
      setNotes("");
      setSuccessMsg("Emergency request posted successfully!");
      await loadHospitalRequests();
      
      // Auto dismiss success toast
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteRequest = async (id: string) => {
    try {
      await completeEmergencyRequest(id);
      setSuccessMsg("Request marked as completed!");
      await loadHospitalRequests();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this emergency blood request?")) return;
    try {
      await deleteEmergencyRequest(id);
      setSuccessMsg("Request deleted.");
      await loadHospitalRequests();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      await updateHospitalProfile({
        hospitalName: hospName,
        contactPerson,
        phoneNumber: phone,
        division: findDivisionForDistrict(hospDistrict),
        district: hospDistrict,
        area: hospArea,
        address
      });
      setEditingProfile(false);
      setSuccessMsg("Hospital profile successfully updated.");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingProfile(false);
    }
  };

  const districtsForDivision = division ? Object.keys(BANGLADESH_GEOGRAPHY[division] || {}) : [];
  const selectedLaunchAreas = district ? DISTRICTS_DATA[district] || [] : [];

  const districtsForHospDivision = hospDivision ? Object.keys(BANGLADESH_GEOGRAPHY[hospDivision] || {}) : [];
  const selectedHospAreas = hospDistrict ? DISTRICTS_DATA[hospDistrict] || [] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* HOSPITAL DASHBOARD HEADER */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-rose-700 rounded-3xl p-6 md:p-8 text-white shadow-lg mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-5 opacity-10">
          <Hospital className="w-48 h-48 stroke-1 fill-white" />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Hospital className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black bg-white/20 px-2.5 py-0.5 rounded-full tracking-wider border border-white/10">
                  Hospital Dashboard
                </span>
                <span className="text-[10px] uppercase font-bold text-red-100 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {hospitalProfile?.area}, {hospitalProfile?.district}
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold mt-1">
                Welcome, {hospitalProfile?.hospitalName || "Hospital Console"}!
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={signOutUser}
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white font-semibold text-xs px-4 py-2.5 rounded-2xl transition flex items-center gap-2 shadow-sm"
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

      {/* DASH BOARD STRIP TABS */}
      <div className="mb-8 border-b border-slate-100 flex gap-4 overflow-x-auto pb-0.5">
        <button
          onClick={() => { setActiveTab("requests"); setActiveMatch(null); }}
          className={`pb-3 text-sm font-bold border-b-2 px-1 transition-all flex items-center gap-2 ${
            activeTab === "requests"
              ? "border-red-600 text-red-650"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          Emergency Blood Requests
        </button>
        <button
          onClick={() => { setActiveTab("search"); setActiveMatch(null); }}
          className={`pb-3 text-sm font-bold border-b-2 px-1 transition-all flex items-center gap-2 ${
            activeTab === "search"
              ? "border-red-600 text-red-650"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Plus className="w-4 h-4" />
          Search Local Donors
        </button>
        <button
          onClick={() => { setActiveTab("settings"); setActiveMatch(null); }}
          className={`pb-3 text-sm font-bold border-b-2 px-1 transition-all flex items-center gap-2 ${
            activeTab === "settings"
              ? "border-red-600 text-red-650"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Settings className="w-4 h-4" />
          Hospital Settings
        </button>
      </div>

      {/* MATCHES OVERLAY PANEL IN SCREEN */}
      {activeMatch && (
        <div className="mb-8">
          <EmergencyMatchCard
            bloodGroup={activeMatch.bloodGroup}
            area={activeMatch.area}
            district={activeMatch.district}
            onClose={() => setActiveMatch(null)}
          />
        </div>
      )}

      {/* RENDER ACTIVE VIEW */}
      {activeTab === "requests" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* EMERGENCY COLLISION FORM LHS */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 md:p-8 max-h-[640px]">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4.5 h-4.5 text-red-600" />
              Create Emergency Request
            </h2>
            <p className="text-slate-500 text-xs mt-0.5 mb-6">
              Launch a public emergency alert for blood. Matching local donors are processed instantly.
            </p>

            <form onSubmit={handleLaunchRequest} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Blood Group Needed
                </label>
                <select
                  required
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                >
                  <option value="">Select Blood Group</option>
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Division
                  </label>
                  <select
                    required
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

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    District
                  </label>
                  <select
                    required
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      setArea("");
                    }}
                    disabled={!division}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 disabled:opacity-50"
                  >
                    <option value="">Select District</option>
                    {districtsForDivision.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Upazila / Area
                  </label>
                  <select
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    disabled={!district}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 disabled:opacity-50"
                  >
                    <option value="">Select Upazila / Area</option>
                    {selectedLaunchAreas.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Emergency Contact Number
                </label>
                <input
                  type="tel"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Additional Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Need 2 bags of A+ blood immediately for surgery at our hospital premises tomorrow morning."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-medium placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-red-650 hover:bg-red-700 bg-red-650 hover:bg-red-700 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs py-3 rounded-xl transition"
              >
                {submitting ? "Launching Alerts..." : "Broadcast Emergency Demand"}
              </button>
            </form>
          </div>

          {/* LAUNCHED REQUEST HISTORY RHS */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-sm p-6 md:p-8">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ListFilter className="w-4.5 h-4.5 text-slate-500" />
              Active and Completed Request History
            </h2>
            <p className="text-slate-500 text-xs mt-0.5 mb-6">
              Manage your published blood requirements. Click matching to fetch live matches.
            </p>

            {loadingReqs ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-16 bg-slate-50 border border-slate-100 rounded-xl"></div>
                <div className="h-16 bg-slate-50 border border-slate-100 rounded-xl"></div>
              </div>
            ) : requests.length === 0 ? (
              <div className="p-16 border-2 border-dashed border-slate-100 rounded-xl text-center text-slate-400 flex flex-col items-center gap-3">
                <AlertTriangle className="w-10 h-10 text-slate-300 stroke-1.5" />
                <div>
                  <p className="font-semibold text-slate-600 text-sm">No emergency alerts launched yet</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Your launched requests will show up here. Use the left form to post one instantly!
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((req) => {
                  const isActive = req.status === "active";
                  return (
                    <div
                      key={req.id}
                      className="p-4 bg-slate-50/50 border border-slate-100 hover:border-slate-200 rounded-2xl transition"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-12 h-12 rounded-xl bg-red-100 text-red-650 text-base font-black flex items-center justify-center border border-red-50">
                            {req.bloodGroup}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-bold text-slate-800 text-sm">
                                Blood Type {req.bloodGroup} Needed
                              </h3>
                              <span
                                className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                  isActive
                                    ? "bg-red-50 text-red-600 border border-red-100"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {req.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" /> {req.area}, {req.district}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isActive && (
                            <button
                              onClick={() =>
                                setActiveMatch({
                                  bloodGroup: req.bloodGroup,
                                  district: req.district,
                                  area: req.area
                                })
                              }
                              className="text-[11px] font-extrabold text-red-650 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-150 inline-flex items-center gap-1 transition"
                            >
                              <Sparkles className="w-3 h-3" /> View Matches
                            </button>
                          )}
                          {isActive && (
                            <button
                              onClick={() => handleCompleteRequest(req.id)}
                              className="text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition"
                            >
                              Mark Completed
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteRequest(req.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {req.notes && (
                        <p className="text-xs text-slate-600 mt-3 italic bg-white border border-slate-50 p-2.5 rounded-xl">
                          "{req.notes}"
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "search" && (
        <div className="space-y-4">
          <SearchDonorsTab
            currentArea={hospitalProfile?.area}
            defaultBloodGroup=""
          />
        </div>
      )}

      {activeTab === "settings" && (
        <div className="max-w-xl mx-auto bg-white border border-slate-100 rounded-2xl shadow-sm p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Settings className="w-5 h-5 text-slate-600" />
              Manage Hospital Profile
            </h2>
            <p className="text-slate-500 text-xs mt-1">
              Keep hospital details, contacts, and physical coordinates updated.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Hospital Registered Name
              </label>
              <input
                type="text"
                required
                value={hospName}
                onChange={(e) => setHospName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-850 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Contact Person
                </label>
                <input
                  type="text"
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Hospital Phone
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Division
                </label>
                <select
                  required
                  value={hospDivision}
                  onChange={(e) => {
                    setHospDivision(e.target.value);
                    setHospDistrict("");
                    setHospArea("");
                  }}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/10"
                >
                  <option value="">Select Division</option>
                  {Object.keys(BANGLADESH_GEOGRAPHY).map((div) => (
                    <option key={div} value={div}>{div}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  District
                </label>
                <select
                  required
                  value={hospDistrict}
                  onChange={(e) => {
                    setHospDistrict(e.target.value);
                    setHospArea("");
                  }}
                  disabled={!hospDivision}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/10 disabled:opacity-50"
                >
                  <option value="">Select District</option>
                  {districtsForHospDivision.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Upazila / Area
                </label>
                <select
                  required
                  value={hospArea}
                  onChange={(e) => setHospArea(e.target.value)}
                  disabled={!hospDistrict}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/10 disabled:opacity-50"
                >
                  <option value="">Select Upazila / Area</option>
                  {selectedHospAreas.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Physical Street Address
              </label>
              <textarea
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={3}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={updatingProfile}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs py-3 rounded-xl shadow-sm transition"
            >
              {updatingProfile ? "Updating Details..." : "Save Hospital Profile Settings"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
