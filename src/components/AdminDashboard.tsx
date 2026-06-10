import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  fetchAdminStats,
  fetchAllUsersAndProfiles,
  deleteUserAccountRecord,
  deleteEmergencyRequest,
  getEmergencyRequests,
  AdminStats,
  AdminAllUsers
} from "../lib/dataService";
import { DonorProfile, HospitalProfile, EmergencyRequest } from "../types";
import {
  Users, Hospital, Heart, AlertTriangle, Shield, Trash2, LogOut,
  RefreshCw, CheckCircle, Search, Mail, Phone, Calendar, ClipboardList
} from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const { signOutUser } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [data, setData] = useState<AdminAllUsers | null>(null);
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState<"users" | "donors" | "hospitals" | "requests">("users");

  const [searchTerm, setSearchTerm] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, u, r] = await Promise.all([
        fetchAdminStats(),
        fetchAllUsersAndProfiles(),
        getEmergencyRequests()
      ]);
      setStats(s || null);
      setData(u || null);
      setRequests(r || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteUser = async (uid: string, role: string) => {
    if (!window.confirm(`CRITICAL WARNING: Are you sure you want to permanently delete this ${role}? This is irreversible.`)) return;
    try {
      await deleteUserAccountRecord(uid, role);
      setSuccess("Account removed successfully.");
      await loadData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReq = async (id: string) => {
    if (!window.confirm("Are you sure you want to retract this emergency request?")) return;
    try {
      await deleteEmergencyRequest(id);
      setSuccess("Emergency alert retracted.");
      await loadData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter listings based on lookup inputs
  const filteredDonors = data?.donors.filter(
    (d) =>
      d.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.bloodGroup.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const filteredHospitals = data?.hospitals.filter(
    (h) =>
      h.hospitalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.area.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const filteredUsers = data?.users.filter(
    (u) =>
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.role && u.role.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  const filteredRequests = requests.filter(
    (r) =>
      r.hospitalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.bloodGroup.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.district.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* ADMIN CONSOLE HEADER */}
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-lg mb-8 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 text-red-500 flex items-center justify-center border border-slate-700">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold flex items-center gap-2">
              BloodLife HQ Security Admin
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Banglasdesh Live Health Registry Controller
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={loadData}
            className="p-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-2xl border border-slate-700 transition"
            title="Refresh database"
          >
            <RefreshCw className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={signOutUser}
            className="bg-red-600 hover:bg-red-700 border border-red-500 text-white font-semibold text-xs px-4 py-2.5 rounded-2xl transition flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl font-semibold flex items-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          {success}
        </div>
      )}

      {/* STATS BENTO GRID */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-24 bg-slate-100 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {/* STATS: TOTAL USERS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-slate-50 text-slate-800 rounded-xl border border-slate-100">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Accounts</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats?.totalUsers || 0}</div>
            </div>
          </div>

          {/* STATS: TOTAL DONORS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-red-50 text-red-650 rounded-xl border border-red-100">
              <Heart className="w-6 h-6 fill-red-500/20" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Donors</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats?.totalDonors || 0}</div>
            </div>
          </div>

          {/* STATS: TOTAL HOSPITALS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-indigo-50 text-indigo-650 rounded-xl border border-indigo-100">
              <Hospital className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Registered Facilities</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats?.totalHospitals || 0}</div>
            </div>
          </div>

          {/* STATS: TOTAL REQUESTS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className="p-3.5 bg-rose-50 text-rose-650 rounded-xl border border-rose-100">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Alerts</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats?.totalRequests || 0}</div>
            </div>
          </div>
        </div>
      )}

      {/* FILTER SEARCH INPUT AND TABS */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 md:p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Sublist selection tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: "users", label: "User Accounts", icon: Users },
            { id: "donors", label: "Donors List", icon: Heart },
            { id: "hospitals", label: "Hospitals", icon: Hospital },
            { id: "requests", label: "Emergency Alerts", icon: ClipboardList }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setSearchTerm(""); }}
                className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition ${
                  activeTab === tab.id
                    ? "bg-slate-900 text-white"
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Global search entry */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Search across ${activeTab}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-500/20"
          />
        </div>
      </div>

      {/* RENDER MASTER TABLES/LISTINGS */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center animate-pulse space-y-3">
            <div className="h-6 bg-slate-100 rounded w-1/3 mx-auto"></div>
            <div className="h-4 bg-slate-100 rounded w-1/4 mx-auto"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* 1. USERS LIST VIEW */}
            {activeTab === "users" && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[10px] tracking-wider uppercase font-bold border-b border-slate-100">
                    <th className="px-6 py-4">UID</th>
                    <th className="px-6 py-4">Email Account</th>
                    <th className="px-6 py-4">Role Assigned</th>
                    <th className="px-6 py-4">System ID Date</th>
                    <th className="px-6 py-4 text-right">Delete Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-450 italic">No users found match search lookup.</td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.uid} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4 font-mono text-[10px] text-slate-400">{u.uid}</td>
                        <td className="px-6 py-4 font-bold flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          {u.email}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                              u.role === "donor"
                                ? "bg-red-50 text-red-600 border border-red-100"
                                : u.role === "hospital"
                                ? "bg-indigo-50 text-indigo-600"
                                : u.role === "admin"
                                ? "bg-slate-900 text-slate-100"
                                : "bg-teal-50 text-teal-650"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {u.createdAt?.toDate ? u.createdAt.toDate().toLocaleDateString() : "Just Now"}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {u.role !== "admin" && (
                            <button
                              onClick={() => handleDeleteUser(u.uid, u.role)}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition"
                              title="Delete user"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {/* 2. DONORS LIST VIEW */}
            {activeTab === "donors" && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[10px] tracking-wider uppercase font-bold border-b border-slate-100">
                    <th className="px-6 py-4">Blood Group</th>
                    <th className="px-6 py-4">Full Name</th>
                    <th className="px-6 py-4">Contact Phone</th>
                    <th className="px-6 py-4">Assigned Location</th>
                    <th className="px-6 py-4">Availability</th>
                    <th className="px-6 py-4 text-right">Deletes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                  {filteredDonors.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-450 italic">No matching donors.</td>
                    </tr>
                  ) : (
                    filteredDonors.map((d) => (
                      <tr key={d.uid} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4">
                          <span className="w-8 h-8 rounded-full bg-red-100 text-red-600 font-extrabold flex items-center justify-center border border-red-50">
                            {d.bloodGroup}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold">{d.fullName}</td>
                        <td className="px-6 py-4 font-mono text-[11px] text-slate-600 flex items-center gap-1 mt-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {d.phoneNumber}
                        </td>
                        <td className="px-6 py-4 text-slate-500">{d.area}, {d.district}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${
                            d.availability === "available" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                          }`}>
                            {d.availability}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleDeleteUser(d.uid, "donor")}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {/* 3. HOSPITALS LIST VIEW */}
            {activeTab === "hospitals" && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[10px] tracking-wider uppercase font-bold border-b border-slate-100">
                    <th className="px-6 py-4">Hospital Name</th>
                    <th className="px-6 py-4">Contact Person</th>
                    <th className="px-6 py-4">Phone Number</th>
                    <th className="px-6 py-4">Area, District</th>
                    <th className="px-6 py-4">Physical Street Address</th>
                    <th className="px-6 py-4 text-right">Deletes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                  {filteredHospitals.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-450 italic">No matching hospitals.</td>
                    </tr>
                  ) : (
                    filteredHospitals.map((h) => (
                      <tr key={h.uid} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4 font-bold">{h.hospitalName}</td>
                        <td className="px-6 py-4 text-slate-650">{h.contactPerson}</td>
                        <td className="px-6 py-4 font-mono">{h.phoneNumber}</td>
                        <td className="px-6 py-4 text-slate-500">{h.area}, {h.district}</td>
                        <td className="px-6 py-4 max-w-xs truncate text-slate-400">{h.address}</td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleDeleteUser(h.uid, "hospital")}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {/* 4. EMERGENCY ALERTS VIEW */}
            {activeTab === "requests" && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[10px] tracking-wider uppercase font-bold border-b border-slate-100">
                    <th className="px-6 py-4">Group Needed</th>
                    <th className="px-6 py-4">Facility Name</th>
                    <th className="px-6 py-4">Contact Phone</th>
                    <th className="px-6 py-4">Incident Area</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Deletes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-450 italic">No requests match.</td>
                    </tr>
                  ) : (
                    filteredRequests.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4">
                          <span className="px-2 py-0.5 bg-red-650 text-white font-extrabold rounded">
                            {r.bloodGroup} Needed
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold">{r.hospitalName}</td>
                        <td className="px-6 py-4 font-mono">{r.contactNumber}</td>
                        <td className="px-6 py-4 text-slate-500">{r.area}, {r.district}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${
                            r.status === "active" ? "bg-red-50 text-red-600" : "bg-slate-105 text-slate-505 bg-slate-100 text-slate-500"
                          }`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleDeleteReq(r.id)}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
