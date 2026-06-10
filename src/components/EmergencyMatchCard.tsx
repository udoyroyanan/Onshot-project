import React, { useEffect, useState } from "react";
import { searchDonors } from "../lib/dataService";
import { DonorProfile } from "../types";
import { Phone, Check, Copy, Heart, MapPin, AlertCircle, Sparkles } from "lucide-react";

interface EmergencyMatchCardProps {
  bloodGroup: string;
  district: string;
  area: string;
  onClose?: () => void;
}

export const EmergencyMatchCard: React.FC<EmergencyMatchCardProps> = ({
  bloodGroup,
  district,
  area,
  onClose
}) => {
  const [matches, setMatches] = useState<DonorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    async function loadMatches() {
      setLoading(true);
      try {
        const donorsList = await searchDonors({ bloodGroup, district, area }, area);
        setMatches(donorsList || []);
      } catch (err) {
        console.error("Error matching emergency donors: ", err);
      } finally {
        setLoading(false);
      }
    }
    loadMatches();
  }, [bloodGroup, district, area]);

  const handleCopy = (phone: string, uid: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(uid);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl border border-red-100 p-6 md:p-8 relative overflow-hidden">
      {/* Decorative pulse effect */}
      <div className="absolute top-0 right-0 -m-8 w-24 h-24 bg-red-400 opacity-5 rounded-full blur-xl animate-pulse"></div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-100 text-red-600 rounded-xl relative">
            <Heart className="w-6 h-6 fill-red-600 animate-heartbeat animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-red-600 bg-red-100/50 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Real-time Matches
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-lg md:text-xl mt-1">
              Matched Blood Donors Found!
            </h3>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-medium text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-xl transition shadow-sm"
          >
            Dimiss
          </button>
        )}
      </div>

      <p className="text-slate-600 text-sm mb-6 font-medium">
        The following available donors match your emergency request for{" "}
        <span className="text-red-600 font-extrabold bg-white border border-red-100 px-2 py-0.5 rounded-md mx-0.5">{bloodGroup}</span>{" "}
        in <span className="font-bold text-slate-800">{area}, {district}</span>. Reach out immediately.
      </p>

      {/* LOADING STATE */}
      {loading && (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-16 bg-white/60 animate-pulse rounded-xl border border-slate-100"></div>
          ))}
        </div>
      )}

      {/* MATCHES LIST */}
      {!loading && matches.length > 0 && (
        <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
          {matches.map((donor) => {
            const isAvailable = donor.availability === "available";
            return (
              <div
                key={donor.uid}
                id={`match-card-${donor.uid}`}
                className="bg-white rounded-xl border border-red-100 hover:border-red-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition shadow-sm hover:shadow"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-red-50 text-red-600 text-sm font-black flex items-center justify-center border border-red-100">
                    {donor.bloodGroup}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-slate-800 text-sm">{donor.fullName}</h4>
                      <span className={`inline-block w-2 h-2 rounded-full ${isAvailable ? "bg-emerald-500" : "bg-amber-500"}`} />
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        {isAvailable ? "Available" : "Busy"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {donor.area}, {donor.district}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-50">
                  <div className="sm:hidden text-xs font-semibold text-slate-500">{donor.phoneNumber}</div>
                  <div className="flex gap-2">
                    <a
                      href={`tel:${donor.phoneNumber}`}
                      className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg shadow-sm"
                    >
                      <Phone className="w-3 h-3" />
                      Call
                    </a>
                    <button
                      onClick={() => handleCopy(donor.phoneNumber, donor.uid)}
                      className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg"
                      title="Copy phone"
                    >
                      {copiedId === donor.uid ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* NO MATCHES STATE */}
      {!loading && matches.length === 0 && (
        <div className="bg-white/80 border border-slate-100 rounded-xl p-6 text-center flex flex-col items-center gap-2">
          <AlertCircle className="w-8 h-8 text-slate-400 stroke-1.5" />
          <h4 className="font-semibold text-slate-700 text-sm">No exact matches nearby</h4>
          <p className="text-xs text-slate-500 max-w-sm">
            No donors of list <span className="font-bold">{bloodGroup}</span> are currently signed up in <span className="font-bold">{area}, {district}</span>. Check general search for nearby districts.
          </p>
        </div>
      )}
    </div>
  );
};
