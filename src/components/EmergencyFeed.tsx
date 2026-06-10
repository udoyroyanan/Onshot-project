import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import {
  createEmergencyRequest,
  getEmergencyRequests,
  completeEmergencyRequest
} from "../lib/dataService";
import { EmergencyRequest, DISTRICTS_DATA, BLOOD_GROUPS, BANGLADESH_GEOGRAPHY } from "../types";
import {
  Plus, Search, MapPin, Phone, AlertCircle, CheckCircle, Clock,
  ArrowLeft, Heart, Calendar, ListFilter, Send, X, ShieldAlert, Check
} from "lucide-react";

interface EmergencyFeedProps {
  onBackToHome: () => void;
}

export const EmergencyFeed: React.FC<EmergencyFeedProps> = ({ onBackToHome }) => {
  const { user, userRole, patientProfile, donorProfile, hospitalProfile } = useAuth();

  const [posts, setPosts] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<"all" | "active" | "completed">("active");

  // Post Modal / Form State
  const [showPostModal, setShowPostModal] = useState(false);
  const [formData, setFormData] = useState({
    bloodGroup: "",
    hospitalName: "",
    division: "",
    district: "",
    area: "",
    contactNumber: "",
    notes: ""
  });
  const [submitting, setSubmitting] = useState(false);

  const loadFeed = async () => {
    setLoading(true);
    try {
      const allPosts = await getEmergencyRequests();
      setPosts(allPosts);
    } catch (err: any) {
      console.error("Error loading emergency requests: ", err);
      setError("Failed to load request feed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
  }, []);

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.bloodGroup || !formData.hospitalName || !formData.district || !formData.area || !formData.contactNumber) {
      alert("Please fill in all mandatory fields.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      // Determine request author ID
      const authorUid = user?.uid || "guest-" + Math.random().toString(36).substring(2, 7);

      await createEmergencyRequest({
        bloodGroup: formData.bloodGroup,
        hospitalName: formData.hospitalName,
        district: formData.district,
        area: formData.area,
        contactNumber: formData.contactNumber,
        notes: formData.notes || "Emergency blood request posted via BloodLife public feed.",
        createdBy: authorUid
      });

      setSuccess("Emergency blood request successfully posted onto the public feed!");
      setShowPostModal(false);
      
      // Reset form
      setFormData({
        bloodGroup: "",
        hospitalName: "",
        division: "",
        district: "",
        area: "",
        contactNumber: "",
        notes: ""
      });

      // Reload
      await loadFeed();
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      console.error(err);
      setError("Could not submit the emergency post. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkCompleted = async (id: string) => {
    try {
      await completeEmergencyRequest(id);
      setSuccess("Status set to Completed!");
      await loadFeed();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter logic
  const filteredPosts = posts.filter(post => {
    // 1. Search Query
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      post.hospitalName.toLowerCase().includes(searchLower) ||
      post.notes.toLowerCase().includes(searchLower) ||
      post.area.toLowerCase().includes(searchLower) ||
      post.district.toLowerCase().includes(searchLower);

    // 2. Blood Group
    const matchesGroup = !selectedGroup || post.bloodGroup === selectedGroup;

    // 3. Division
    const matchesDivision = !selectedDivision || post.division === selectedDivision;

    // 4. District
    const matchesDistrict = !selectedDistrict || post.district === selectedDistrict;

    // 5. Status
    const matchesStatus = 
      selectedStatus === "all" || 
      (selectedStatus === "active" && post.status === "active") ||
      (selectedStatus === "completed" && post.status === "completed");

    return matchesSearch && matchesGroup && matchesDivision && matchesDistrict && matchesStatus;
  });

  const districtsForDivision = formData.division ? Object.keys(BANGLADESH_GEOGRAPHY[formData.division] || {}) : [];
  const areasForDistrict = formData.district ? DISTRICTS_DATA[formData.district] || [] : [];

  const districtsForFilter = selectedDivision ? Object.keys(BANGLADESH_GEOGRAPHY[selectedDivision] || {}) : [];

  const getFormatDate = (timestamp: any) => {
    if (!timestamp) return "Just now";
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    }
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 transition flex items-center justify-center text-slate-600 cursor-pointer"
            title="Go Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[10px] uppercase font-black bg-red-50 text-red-700 px-2.5 py-0.5 rounded-full border border-red-100">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
                Emergency Requests Feed
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 mt-1">
              Live Blood Requests Directory
            </h1>
          </div>
        </div>

        <button
          onClick={() => setShowPostModal(true)}
          className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm px-5 py-3 rounded-2xl shadow-lg shadow-red-100 hover:scale-[1.01] transition flex items-center justify-center gap-2 cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-5 h-5" />
          Post Blood Request
        </button>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl font-semibold flex items-center gap-2 text-sm shadow-sm animate-fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          {success}
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl font-bold flex items-center gap-2 text-sm shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-600" />
          {error}
        </div>
      )}

      {/* 2. FILTER & SEARCH CONTROLS */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm p-5 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <ListFilter className="w-4 h-4 text-red-600" />
          <span className="text-xs font-black uppercase tracking-wider text-slate-500">Filter Directory</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-450 text-slate-400" />
            <input
              type="text"
              placeholder="Search hospital or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-55 bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-4 text-xs font-semibold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-slate-900"
            />
          </div>

          {/* Blood group selection */}
          <div>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              <option value="">Blood Group: All</option>
              {BLOOD_GROUPS.map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          {/* Division selection */}
          <div>
            <select
              value={selectedDivision}
              onChange={(e) => {
                setSelectedDivision(e.target.value);
                setSelectedDistrict("");
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              <option value="">Division: All</option>
              {Object.keys(BANGLADESH_GEOGRAPHY).map((div) => (
                <option key={div} value={div}>{div}</option>
              ))}
            </select>
          </div>

          {/* District selection */}
          <div>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              disabled={!selectedDivision}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 disabled:opacity-50"
            >
              <option value="">District: All</option>
              {districtsForFilter.map((dist) => (
                <option key={dist} value={dist}>{dist}</option>
              ))}
            </select>
          </div>

          {/* Status filter tabs */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            >
              <option value="active">Status: Active Only</option>
              <option value="completed">Status: Completed Only</option>
              <option value="all">Status: Show All</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. REQUESTS GRID CONTAINER */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-8 h-8 rounded-full border-4 border-t-red-650 border-red-200 animate-spin mx-auto mb-4"></div>
          <p className="text-xs font-bold text-slate-500">Querying live emergency directory...</p>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-16 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-500 mx-auto mb-4 border border-red-100 shadow-sm">
            <Heart className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-base font-extrabold text-slate-900">No matching requests found</h3>
          <p className="text-xs text-slate-500 mt-2 max-w-md mx-auto font-medium">
            অনুগ্রহ করে আপনার নির্বাচিত রক্তের গ্রুপ কিংবা জেলা পরিবর্তন করে দেখুন, অথবা পাবলিক ফিডে সরাসরি আপনাদের নিজস্ব একটি জরুরী রক্তের আবেদন পোস্ট করুন।
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedGroup("");
              setSelectedDivision("");
              setSelectedDistrict("");
              setSelectedStatus("active");
            }}
            className="mt-5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-xl border border-red-100 transition cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => {
            const isCreator = user && (user.uid === post.createdBy);
            return (
              <div
                key={post.id}
                className={`bg-white border text-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between hover:border-slate-200 relative overflow-hidden ${
                  post.status === "completed" ? "bg-slate-50/70 border-slate-150" : "border-slate-100"
                }`}
              >
                {/* Visual blood type indicator */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-red-600 text-white font-black text-sm flex items-center justify-center border border-red-500 shadow-sm shadow-red-500/10">
                      {post.bloodGroup}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-slate-900 line-clamp-1">
                        {post.hospitalName}
                      </h4>
                      <p className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {post.area}, {post.district}
                      </p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border ${
                    post.status === "completed"
                      ? "bg-slate-100 text-slate-600 border-slate-200"
                      : "bg-red-50 text-red-700 border-red-100 animate-pulse"
                  }`}>
                    {post.status === "completed" ? "✅ Completed" : "🚨 Active"}
                  </span>
                </div>

                {/* Patient / Request Notes */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-5 text-xs text-slate-650 leading-relaxed min-h-[90px] text-slate-600">
                  {post.notes}
                </div>

                {/* Contact Row */}
                <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {getFormatDate(post.createdAt)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Ref: {post.id.substring(4, 9).toUpperCase()}
                    </span>
                  </div>

                  {/* Phone Call Box */}
                  <a
                    href={`tel:${post.contactNumber}`}
                    className="flex items-center justify-between p-3 bg-red-50/50 hover:bg-red-50 border border-red-100 rounded-2xl text-xs font-black text-slate-800 transition group cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 text-red-800">
                      <Phone className="w-4 h-4 text-red-550 fill-red-100" />
                      {post.contactNumber}
                    </span>
                    <span className="text-[10px] text-red-700 uppercase tracking-widest group-hover:underline">
                      Call Patient
                    </span>
                  </a>

                  {/* Completion Action for creators/hospitals */}
                  {isCreator && post.status === "active" && (
                    <button
                      onClick={() => handleMarkCompleted(post.id)}
                      className="mt-1 w-full bg-emerald-50 border border-emerald-100 text-emerald-800 hover:bg-emerald-100 py-2.5 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Mark Request as Completed
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. POST FORM MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 w-full max-w-lg shadow-2xl relative max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg">Post Emergency Blood Request</h3>
                <p className="text-xs text-slate-500 mt-0.5">Publish your request details to the public listing feed immediately.</p>
              </div>
              <button
                onClick={() => setShowPostModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scroll Content */}
            <form onSubmit={handlePostSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-4">
                {/* Blood Group select */}
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-500 mb-1">
                    Blood Group Required <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-bold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  >
                    <option value="">Select Group</option>
                    {BLOOD_GROUPS.map(gb => (
                      <option key={gb} value={gb}>{gb}</option>
                    ))}
                  </select>
                </div>

                {/* Contact phone number */}
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-500 mb-1">
                    Contact Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 01712345678"
                    value={formData.contactNumber}
                    onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-bold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-slate-900"
                  />
                </div>
              </div>

              {/* Hospital details */}
              <div>
                <label className="block text-[11px] font-black uppercase text-slate-500 mb-1">
                  Hospital Name & Medical Center <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dhaka Medical College Hospital"
                  value={formData.hospitalName}
                  onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs font-bold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-slate-900"
                />
              </div>

              {/* Geographic Hierarchy dropdowns */}
              <div className="grid grid-cols-3 gap-3">
                {/* Division dropdown */}
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                    Division <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.division}
                    onChange={(e) => setFormData({ ...formData, division: e.target.value, district: "", area: "" })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-2.5 text-xs font-bold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  >
                    <option value="">Select</option>
                    {Object.keys(BANGLADESH_GEOGRAPHY).map((div) => (
                      <option key={div} value={div}>{div}</option>
                    ))}
                  </select>
                </div>

                {/* District dropdown */}
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                    District <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.district}
                    disabled={!formData.division}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value, area: "" })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-2.5 text-xs font-bold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 disabled:opacity-50"
                  >
                    <option value="">Select</option>
                    {districtsForDivision.map((dist) => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                </div>

                {/* Area dropdown */}
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                    Area/Upazila <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.area}
                    disabled={!formData.district}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-2.5 text-xs font-bold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 disabled:opacity-50"
                  >
                    <option value="">Select</option>
                    {areasForDistrict.map((ar) => (
                      <option key={ar} value={ar}>{ar}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Notes Context box */}
              <div>
                <label className="block text-[11px] font-black uppercase text-slate-500 mb-1">
                  Urgency Notes & Detailed Requirements
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe patient status, surgery schedule, bags required or special guidelines..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-slate-900"
                ></textarea>
              </div>

              {/* Submit & Cancel triggers */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2.5 text-xs font-bold border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-red-100 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded-full border-2 border-t-white border-transparent animate-spin"></div>
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Publish Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
