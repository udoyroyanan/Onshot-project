import React, { useState, useEffect } from "react";
import { searchDonors, SearchFilters } from "../lib/dataService";
import { DonorProfile, DISTRICTS_DATA, BLOOD_GROUPS, BANGLADESH_GEOGRAPHY } from "../types";
import { Search, MapPin, Phone, CheckCircle2, AlertCircle, Copy, Check, Users } from "lucide-react";

interface SearchDonorsTabProps {
  currentArea?: string;
  defaultBloodGroup?: string;
}

export const SearchDonorsTab: React.FC<SearchDonorsTabProps> = ({
  currentArea,
  defaultBloodGroup = ""
}) => {
  const [bloodGroup, setBloodGroup] = useState(defaultBloodGroup);
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  const [donors, setDonors] = useState<DonorProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Trigger search on component load or filter change
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const filters: SearchFilters = {
        bloodGroup,
        division,
        district,
        area
      };
      const results = await searchDonors(filters, currentArea || area);
      setDonors(results || []);
    } catch (err: any) {
      console.error("Search error: ", err);
      setError("Unable to find donors. Please check connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, [bloodGroup, division, district, area]);

  const handleCopyNumber = (phone: string, id: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const districtsForDivision = division ? Object.keys(BANGLADESH_GEOGRAPHY[division] || {}) : [];
  const selectedDistrictAreas = district ? DISTRICTS_DATA[district] || [] : [];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-red-600" />
          Search Local Blood Donors
        </h2>
        <p className="text-slate-500 text-sm mt-1">
          রক্তদাতাদের তালিকা অনুসন্ধান ও সরাসরি যোগাযোগ করুন। এলাকা ও উপলব্ধতার ভিত্তিতে সাজানো।
        </p>
      </div>

      {/* FILTER CONTROLS */}
      <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Blood Group selector buttons row */}
        <div className="md:col-span-3 lg:col-span-1">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Blood Group
          </label>
          <div className="flex flex-wrap gap-1.5">
            <button
               type="button"
               onClick={() => setBloodGroup("")}
               className={`h-9 px-3 flex items-center justify-center rounded-xl border text-[11px] font-extrabold transition-all duration-200 cursor-pointer ${
                 bloodGroup === ""
                   ? "border-2 border-red-600 bg-red-50 text-red-700 shadow-sm font-black"
                   : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:border-slate-300"
               }`}
            >
              ANY
            </button>
            {BLOOD_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setBloodGroup(g)}
                className={`h-9 w-10 flex items-center justify-center rounded-xl border text-xs font-black transition-all duration-200 cursor-pointer ${
                  bloodGroup === g
                    ? "border-2 border-red-600 bg-red-50 text-red-700 shadow-sm"
                    : "border-slate-200 bg-slate-50 text-slate-650 hover:bg-slate-100 hover:border-slate-300"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Division Select */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Division
          </label>
          <div className="relative">
            <select
              value={division}
              onChange={(e) => {
                setDivision(e.target.value);
                setDistrict("");
                setArea("");
              }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 transition-all appearance-none"
            >
              <option value="">All Divisions</option>
              {Object.keys(BANGLADESH_GEOGRAPHY).map((divName) => (
                <option key={divName} value={divName}>
                  {divName}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
              <span className="text-[10px]">▼</span>
            </div>
          </div>
        </div>

        {/* District Select */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            District
          </label>
          <div className="relative">
            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setArea(""); // Reset area
              }}
              disabled={!division}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 transition-all appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">All Districts</option>
              {districtsForDivision.map((distName) => (
                <option key={distName} value={distName}>
                  {distName}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
              <span className="text-[10px]">▼</span>
            </div>
          </div>
        </div>
      </form>

      {/* SEARCH STATS */}
      {!loading && !error && (
        <div className="text-xs text-slate-500 mb-4 bg-slate-50 px-4 py-2 rounded-lg inline-flex items-center gap-1.5 border border-slate-100">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          আপনার অনুসন্ধানে <span className="font-bold text-slate-800">{donors.length}</span> জন রক্তদাতা পাওয়া গেছে।
        </div>
      )}

      {/* LOADING STATE - skeleton block */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 bg-slate-50 border border-slate-100 rounded-2xl animate-pulse flex p-5 items-center justify-between">
              <div className="space-y-3 w-1/2">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                <div className="h-3 bg-slate-200 rounded w-1/3"></div>
              </div>
              <div className="h-8 bg-slate-200 rounded-xl w-24"></div>
            </div>
          ))}
        </div>
      )}

      {/* ERROR STATE */}
      {!loading && error && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-2xl text-center text-red-600 flex flex-col items-center gap-2">
          <AlertCircle className="w-10 h-10" />
          <p className="font-semibold">{error}</p>
          <button
            onClick={() => handleSearch()}
            className="mt-2 text-xs bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-xl"
          >
            Retry Search
          </button>
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && donors.length === 0 && (
        <div className="p-12 border-2 border-dashed border-slate-100 rounded-2xl text-center text-slate-500 flex flex-col items-center gap-3">
          <Search className="w-12 h-12 text-slate-300 stroke-1" />
          <div>
            <p className="font-semibold text-slate-700">রক্তদাতা পাওয়া যায়নি</p>
            <p className="text-sm text-slate-400 mt-1 max-w-md">
              এই নির্দিষ্ট ফিল্টার সমূহের অধীনে কোন রক্তদাতা খুঁজে পাওয়া যায়নি। অনুগ্রহ করে জেলা বা বিভাগের অবস্থান পরিবর্তন করে আবার চেষ্টা করুন।
            </p>
          </div>
        </div>
      )}

      {/* RESULTS LIST */}
      {!loading && !error && donors.length > 0 && (
        <div className="space-y-4">
          {donors.map((donor) => {
            const isAvailable = donor.availability === "available";
            return (
              <div
                key={donor.uid}
                id={`donor-card-${donor.uid}`}
                className="group relative transition-all duration-300 hover:shadow-md border border-slate-100 hover:border-slate-200 rounded-2xl p-5 md:p-6 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                {/* Information LHS */}
                <div className="flex items-start gap-4">
                  {/* Blood Badge Icon */}
                  <div className="w-14 h-14 shrink-0 rounded-2xl bg-red-50 text-red-600 flex flex-col items-center justify-center border border-red-100">
                    <span className="text-lg font-black leading-none">{donor.bloodGroup}</span>
                    <span className="text-[9px] font-bold tracking-wider uppercase opacity-80 mt-1">Group</span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-red-600 transition-colors">
                        {donor.fullName}
                      </h3>
                      {/* Availability status badge */}
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 px-1.5 py-0.5 rounded-full ${
                          isAvailable
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : "bg-amber-50 text-amber-700 border border-amber-100"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? "bg-emerald-500 shadow-sm" : "bg-amber-500 shadow-sm"}`}></span>
                        {isAvailable ? "Available" : "Busy"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-slate-500 text-xs mt-2 font-medium">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {donor.area}, {donor.district}
                      </span>
                      {donor.lastDonationDate ? (
                        <span className="bg-slate-100 text-slate-600 font-semibold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded">
                          Last donated: {donor.lastDonationDate}
                        </span>
                      ) : (
                        <span className="bg-emerald-50 text-emerald-700 font-semibold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded">
                          First-time Donor
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions RHS */}
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t border-slate-50 sm:border-0 pt-3 sm:pt-0 gap-2">
                  <div className="text-left sm:text-right hidden sm:block">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Contact Number</div>
                    <div className="text-sm font-semibold text-slate-800">{donor.phoneNumber}</div>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto">
                    {/* Dial button */}
                    <a
                      href={`tel:${donor.phoneNumber}`}
                      id={`call-donor-${donor.uid}`}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-red-650 hover:bg-red-700 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-sm hover:shadow transition-all"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call Donor
                    </a>

                    {/* Copy button */}
                    <button
                      type="button"
                      id={`copy-donor-phone-${donor.uid}`}
                      onClick={() => handleCopyNumber(donor.phoneNumber, donor.uid)}
                      className="inline-flex items-center justify-center bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 font-medium text-xs p-2.5 rounded-xl transition-all"
                      title="Copy phone number"
                    >
                      {copiedId === donor.uid ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
