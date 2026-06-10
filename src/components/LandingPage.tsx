import React, { useState } from "react";
import { SearchDonorsTab } from "./SearchDonorsTab";
import {
  Heart, Users, Shield, Award, Clock, ArrowRight, Hospital, MapPin,
  ChevronRight, Sparkles, Check, PhoneCall, AlertTriangle, UserPlus, LogIn
} from "lucide-react";

interface LandingPageProps {
  onNavigate: (view: "login" | "register" | "dashboard" | "feed") => void;
  isAuthenticated: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  isAuthenticated
}) => {
  const [showSearch, setShowSearch] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans selection:bg-red-500 selection:text-white">
      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center border border-red-500 shadow-md shadow-red-500/10 transition-transform duration-300 group-hover:scale-105">
              <Heart className="w-5 h-5 text-white fill-white animate-pulse" />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tight">
              Blood<span className="text-red-600 transition-colors duration-200 group-hover:text-red-700">Life</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-bold text-slate-600">
            <button onClick={() => onNavigate("feed")} className="text-red-650 hover:text-red-700 hover:scale-105 transition-all duration-200 flex items-center gap-1.5 font-black uppercase tracking-wider cursor-pointer mr-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
              Emergency Feed
            </button>
            <button onClick={() => scrollToSection("features")} className="hover:text-red-650 transition-colors duration-200 cursor-pointer">Features</button>
            <button onClick={() => scrollToSection("how-it-works")} className="hover:text-red-650 transition-colors duration-200 cursor-pointer">How It Works</button>
            <button onClick={() => scrollToSection("why-us")} className="hover:text-red-650 transition-colors duration-200 cursor-pointer">Why BloodLife</button>
            <button onClick={() => scrollToSection("emergency-section")} className="hover:text-red-600 text-red-650 hover:scale-105 transition-all duration-200 flex items-center gap-1.5 font-extrabold cursor-pointer">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
              Find Blood
            </button>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <button
                onClick={() => onNavigate("dashboard")}
                className="bg-slate-900 hover:bg-slate-850 text-white font-bold text-[12px] px-5 py-2.5 rounded-xl border border-slate-950 transition-all shadow-sm hover:scale-[1.02] cursor-pointer"
              >
                Go to Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  id="landing-login-btn"
                  onClick={() => onNavigate("login")}
                  className="text-slate-600 hover:text-slate-900 font-bold text-[12px] px-3.5 py-2.5 transition flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 rounded-lg"
                >
                  <LogIn className="w-4 h-4 text-slate-500" />
                  Log In
                </button>
                <button
                  type="button"
                  id="landing-register-btn"
                  onClick={() => onNavigate("register")}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-[12px] px-5 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-md shadow-red-100 hover:scale-[1.02] cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 md:py-32 overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(239,68,68,0.08),rgba(255,255,255,0))]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-6 text-left">
            <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-bold border border-red-100">
              <Sparkles className="w-3.5 h-3.5 fill-red-500/20" /> Live Hyper-Local Ecosystem in Bangladesh
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.1] tracking-tight">
              Find Blood Donors <br />Near You in <span className="text-red-600 relative">Minutes.</span>
            </h1>
            <p className="text-slate-500 text-base md:text-lg max-w-xl leading-relaxed font-semibold">
              জরুরী পরিস্থিতিতে রক্তদাতা, হাসপাতাল এবং রোগীদের তাত্ক্ষণিকভাবে সংযুক্ত করতে সাহায্য করে BloodLife। কোন ফি নেই এবং সম্পূর্ণ নির্ভুল হাইপার-লোকাল সুবিধা।
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowSearch(true);
                  setTimeout(() => scrollToSection("emergency-section"), 150);
                }}
                className="bg-red-650 hover:bg-red-700 bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm px-8 py-4 rounded-2xl shadow-xl shadow-red-500/15 hover:shadow-red-550 transition flex items-center justify-center gap-2"
              >
                Find Blood Now
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("register")}
                className="bg-white border border-slate-200 text-slate-850 hover:bg-slate-50 font-bold text-sm px-8 py-4 rounded-2xl shadow-sm transition flex items-center justify-center gap-2"
              >
                Become a Donor
                <Heart className="w-4.5 h-4.5 text-red-500 fill-red-100" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-sm lg:max-w-none">
              {/* Floating Emergency Panel Mockup */}
              <div className="bg-white/90 backdrop-blur border border-slate-100 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                    <PhoneCall className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">Live SOS Requests</h4>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">তাত্ক্ষণিক রিয়েল-টাইম আপডেট</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 bg-red-50/50 border border-red-100 rounded-2xl text-xs">
                    <div>
                      <span className="bg-red-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded uppercase font-mono mr-1.5">AB+</span>
                      <span className="font-extrabold text-slate-800">Savar Hospital</span>
                    </div>
                    <span className="text-[9px] text-red-600 font-bold uppercase tracking-wider bg-red-100 px-2 py-0.5 rounded-full">ACTIVE</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-150 rounded-2xl text-xs">
                    <div>
                      <span className="bg-slate-850 text-slate-800 bg-slate-200 font-black text-[9px] px-1.5 py-0.5 rounded uppercase font-mono mr-1.5">O-</span>
                      <span className="font-extrabold text-slate-800">Sylhet Osmani</span>
                    </div>
                    <span className="text-[9px] text-emerald-700 font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-full">MATCHED</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 text-center">
                  <div className="text-[11px] font-bold text-slate-400">সিস্টেমে মোট সফল রক্তদাতা</div>
                  <div className="text-3xl font-black text-slate-900 mt-1">4,821+ <span className="text-xs text-red-500 font-bold">BD</span></div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 w-72 h-72 bg-gradient-to-tr from-red-600 to-rose-400 opacity-20 rounded-full blur-3xl rounded-3xl -z-10"></div>
            </div>
          </div>

        </div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="bg-white border-y border-slate-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { metric: "1,500+", label: "Verified Donors" },
            { metric: "98.4%", label: "Matching Success Rate" },
            { metric: "2-3 Mins", label: "Average Response Time" },
            { metric: "64 Districts", label: "National Coverage" }
          ].map((stat, idx) => (
            <div key={idx} className="text-center md:border-r last:border-0 border-slate-200/60 py-3">
              <div className="text-2xl md:text-3.5xl font-black text-slate-900">{stat.metric}</div>
              <div className="text-slate-400 text-xs font-semibold uppercase mt-1 tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-16">
          <div className="space-y-4 max-w-2xl mx-auto">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full inline-block">Simple Workflow</h2>
            <h3 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">How BloodLife Connects Lives</h3>
            <p className="text-slate-500 text-sm md:text-base font-semibold">গুরুতর স্বাস্থ্য জরুরী পরিস্থিতিতে রক্তদাতা পাওয়ার জন্য তিনটি সহজ পদক্ষেপ।</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Launch SOS Demand",
                description: "রোগী বা হাসপাতাল রক্তের গ্রুপ, হাসপাতালের নাম, জেলা এবং এলাকা উল্লেখ করে একটি জরুরী অ্যালার্ট পোস্ট করবেন।",
                color: "bg-red-50 text-red-600 border-red-100"
              },
              {
                step: "2",
                title: "Algorithmic Precision Match",
                description: "আমাদের সিস্টেম এলাকা অনুযায়ী তথ্য একত্রিত করে তাৎক্ষণিকভাবে স্থানীয় উপযুক্ত রক্তদাতাদের তালিকা প্রস্তুত করে।",
                color: "bg-slate-900 text-white border-slate-800"
              },
              {
                step: "3",
                title: "Connect & Collect",
                description: "সরাসরি ফোন কলের মাধ্যমে উপলব্ধ রক্তদাতার সাথে যোগাযোগ করুন। কোন মধ্যস্বত্বভোগী ছাড়াই দ্রুত রক্ত সংগ্রহের ব্যবস্থা করুন।",
                color: "bg-red-50 text-red-600 border-red-100"
              }
            ].map((node, i) => (
              <div key={i} className="bg-white border border-slate-100 p-8 rounded-3xl relative hover:shadow-md transition">
                <div className={`w-12 h-12 rounded-2xl ${node.color} font-black text-lg flex items-center justify-center border mb-6`}>
                  {node.step}
                </div>
                <h4 className="font-extrabold text-slate-900 text-lg mb-3">{node.title}</h4>
                <p className="text-slate-500 text-xs leading-relaxed">{node.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEARCH OR EMERGENCY CTA PANEL */}
      <section id="emergency-section" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-12">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-105 bg-red-100 text-red-700 text-xs font-black rounded-full uppercase tracking-wider border border-red-200">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600 animate-pulse fill-red-100" /> Emergency Donor Finder
            </span>
            <h3 className="text-3xl font-black text-slate-900 leading-tight">Instant Hyper-Local Search Engine</h3>
            <p className="text-slate-500 text-sm max-w-lg mx-auto font-semibold">
              রিয়েল-টাইমে আমাদের বাংলাদেশ জুড়ে যাচাইকৃত রক্তদাতাদের ডাটাবেজ অনুসন্ধান করুন। নিচে প্রয়োজনীয় তথ্য নির্বাচন করে জীবন রক্ষাকারী ব্যক্তির সাথে তাৎক্ষণিক যোগাযোগ করুন।
            </p>
          </div>

          <SearchDonorsTab />
        </div>
      </section>

      {/* WHY BLOODLIFE FEATURES */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 text-center space-y-16">
          <div className="space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full inline-block">Unique Values</h2>
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">Why Choose BloodLife</h3>
            <p className="text-slate-550 text-sm font-semibold">গতি, স্বচ্ছতা এবং নিরাপত্তার সাথে তৈরি রক্তদাতা প্ল্যাটফর্ম।</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Clock,
                title: "Instant Response Rate",
                description: "পরিচিত রক্তদাতা খুঁজতে ঘণ্টার পর ঘণ্টা সময় সাশ্রয় করে। ম্যানুয়াল ফেসবুক বা সোশ্যাল মিডিয়া পোস্টের পরিবর্তে মাত্র কয়েক মিনিটে রক্তদাতা খুঁজে বের করে।"
              },
              {
                icon: Shield,
                title: "Verified Privacy Guard",
                description: "নিরাপত্তা নীতি তথ্যের সুরক্ষা নিশ্চিত করে। কেবল নিবন্ধিত এবং যাচাইকৃত ব্যবহারকারীগণ সরাসরি রক্তদাতার মোবাইল নম্বর দেখতে পারেন।"
              },
              {
                icon: Award,
                title: "64 Districts Support",
                description: "আমাদের সিস্টেমে সবকটি বিভাগ, জেলা, উপজেলা এবং দূরবর্তী এলাকাগুলোর নিখুঁত তালিকা আগে থেকেই সেট করা আছে।"
              }
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div key={i} className="bg-white border border-slate-100 rounded-3xl p-6 text-left hover:shadow transition">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100 mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-slate-900 text-base mb-2">{feature.title}</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BECOME A DONOR SEED */}
      <section className="bg-slate-900 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(220,38,38,0.15),transparent)]"></div>
        <div className="max-w-5xl mx-auto px-4 relative z-10 text-center space-y-6">
          <Heart className="w-12 h-12 text-red-500 fill-red-500 animate-pulse mx-auto" />
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Be a Hero. Save a Patient's Life Today.</h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto font-medium">
            আপনার দেওয়া মাত্র এক ব্যাগ রক্ত বাঁচাতে পারে ৩টি তাজা প্রাণ। এর জন্য আপনার দিনের মাত্র ১০ মিনিট সময় প্রয়োজন হবে। আজই একজন নিবন্ধিত রক্তদাতা হিসেবে যোগ দিন।
          </p>
          <div className="pt-4">
            <button
              onClick={() => onNavigate("register")}
              className="bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm px-8 py-3.5 rounded-xl border border-red-550 transition shadow-lg shadow-red-500/20"
            >
              Sign Up as Donor
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-12 text-slate-500 text-xs font-medium">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
              <Heart className="w-4.5 h-4.5 text-white fill-white" />
            </div>
            <span className="text-base font-black text-slate-900">Blood<span className="text-red-600">Life</span></span>
          </div>

          <div>
            &copy; {new Date().getFullYear()} BloodLife Bangladesh. All rights reserved. Made for Life & Hope.
          </div>

          <div className="flex gap-4">
            <a href="#" className="hover:text-red-600">Privacy Policy</a>
            <span>&bull;</span>
            <a href="#" className="hover:text-red-600">Terms of Service</a>
            <span>&bull;</span>
            <a href="mailto:support@bloodlife.com" className="hover:text-red-700">Contact Helpdesk</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
