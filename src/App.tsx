/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LandingPage } from "./components/LandingPage";
import { DonorDashboard } from "./components/DonorDashboard";
import { HospitalDashboard } from "./components/HospitalDashboard";
import { PatientDashboard } from "./components/PatientDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { EmergencyFeed } from "./components/EmergencyFeed";
import { DISTRICTS_DATA, BLOOD_GROUPS } from "./types";
import {
  Heart, Mail, KeyRound, Key, User, Building2, MapPin, Phone,
  ArrowLeft, Compass, AlertCircle, Eye, EyeOff, Sparkles, CheckCircle, Shield, LogOut
} from "lucide-react";

type ViewState = "landing" | "login" | "register" | "dashboard" | "feed";

function AppContent() {
  const {
    user,
    userRole,
    loading,
    error,
    signIn,
    signUpAsDonor,
    signUpAsHospital,
    signUpAsPatient,
    startSimulatedSession,
    signOutUser
  } = useAuth();

  const [view, setView] = useState<ViewState>("landing");
  const [showPassword, setShowPassword] = useState(false);

  // Sign In Local States
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [submittingLogin, setSubmittingLogin] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Registration Local States
  const [regRole, setRegRole] = useState<"donor" | "hospital" | "patient">("donor");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  
  // Registration Profile Fields
  const [fullName, setFullName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  
  // Hospital specialized profile
  const [hospitalName, setHospitalName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [address, setAddress] = useState("");
  
  const [submittingReg, setSubmittingReg] = useState(false);
  const [regError, setRegError] = useState("");

  // Redirect users to dashboard after login / signup is successful
  useEffect(() => {
    if (user && view !== "dashboard" && view !== "landing" && view !== "feed") {
      setView("dashboard");
    }
  }, [user]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLogin(true);
    setLoginError("");
    try {
      await signIn(loginEmail, loginPassword);
      setView("dashboard");
    } catch (err: any) {
      setLoginError(err?.message || "Invalid credentials. Please verify your email and password.");
    } finally {
      setSubmittingLogin(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReg(true);
    setRegError("");

    if (!regEmail || !regPassword) {
      setRegError("Email and password are required.");
      setSubmittingReg(false);
      return;
    }

    try {
      if (regRole === "donor") {
        if (!fullName || !bloodGroup || !phoneNumber || !district || !area) {
          setRegError("Please specify all required donor fields.");
          setSubmittingReg(false);
          return;
        }
        await signUpAsDonor(regEmail, regPassword, fullName, bloodGroup, phoneNumber, district, area);
      } else if (regRole === "hospital") {
        if (!hospitalName || !contactPerson || !phoneNumber || !district || !area || !address) {
          setRegError("Please fill in all hospital coordinates.");
          setSubmittingReg(false);
          return;
        }
        await signUpAsHospital(regEmail, regPassword, hospitalName, contactPerson, phoneNumber, district, area, address);
      } else {
        // Patient
        if (!fullName || !phoneNumber || !district || !area) {
          setRegError("Please complete patient contact fields.");
          setSubmittingReg(false);
          return;
        }
        await signUpAsPatient(regEmail, regPassword, fullName, phoneNumber, district, area);
      }
      setView("dashboard");
    } catch (err: any) {
      setRegError(err?.message || "Registration failed. Please choose another email and try again.");
    } finally {
      setSubmittingReg(false);
    }
  };

  const selectedRegisterAreas = district ? DISTRICTS_DATA[district] || [] : [];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4">
        <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center border border-red-500 animate-pulse relative shadow-md">
          <Heart className="w-6 h-6 text-white fill-white" />
        </div>
        <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
          Syncing secure platform logs...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* 1. LANDING VIEW */}
      {view === "landing" && (
        <LandingPage
          onNavigate={(target) => setView(target)}
          isAuthenticated={!!user}
        />
      )}

      {/* 2. LOGIN FORM */}
      {view === "login" && (
        <div className="min-h-screen flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-white via-slate-50 to-red-50/20 relative">
          <button
            type="button"
            onClick={() => setView("landing")}
            className="absolute top-6 left-6 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-sm transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>

          <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-6 md:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-red-650 bg-red-600 flex items-center justify-center border border-red-500 mx-auto shadow-md">
                <Heart className="w-6 h-6 text-white fill-white" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">Welcome Back</h2>
              <p className="text-xs text-slate-500">Log in to your BloodLife Bangladesh emergency profile</p>
            </div>

            {/* INSTANT DEMO PANEL */}
            <div className="bg-gradient-to-r from-red-50 to-rose-50/50 border border-red-100 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] font-black tracking-wider text-red-600 uppercase">
                <Sparkles className="w-4 h-4 fill-red-100 animate-pulse text-red-600" />
                <span>Instant Demo Workspace (1-Click)</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal font-medium">Bypass Firebase credential constraints and explore all features immediately as any role:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="demo-login-donor"
                  onClick={() => {
                    startSimulatedSession("donor");
                    setView("dashboard");
                  }}
                  className="bg-white hover:bg-red-50 text-slate-800 hover:text-red-700 border border-slate-200 hover:border-red-200 rounded-xl py-2 px-2.5 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1"
                >
                  <Heart className="w-3.5 h-3.5 text-red-500 fill-red-100" />
                  <span>Demo Donor</span>
                </button>
                <button
                  type="button"
                  id="demo-login-hospital"
                  onClick={() => {
                    startSimulatedSession("hospital");
                    setView("dashboard");
                  }}
                  className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-xl py-2 px-2.5 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1"
                >
                  <Building2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Demo Hosp</span>
                </button>
                <button
                  type="button"
                  id="demo-login-patient"
                  onClick={() => {
                    startSimulatedSession("patient");
                    setView("dashboard");
                  }}
                  className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-xl py-2 px-2.5 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1"
                >
                  <User className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Demo Patient</span>
                </button>
                <button
                  type="button"
                  id="demo-login-admin"
                  onClick={() => {
                    startSimulatedSession("admin");
                    setView("dashboard");
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-2 px-2.5 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1"
                >
                  <Shield className="w-3.5 h-3.5 text-yellow-500" />
                  <span>Demo Admin</span>
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3.5 bg-red-50 border border-red-150 text-red-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
                <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-500" />
                {loginError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-650 mb-1.5 uppercase tracking-wide">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    id="login-email"
                    placeholder="e.g. rahim@gmail.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-650 mb-1.5 uppercase tracking-wide">
                  Account Password
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    id="login-password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-450 hover:text-slate-700"
                    title="Toggle visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                id="login-submit-btn"
                disabled={submittingLogin}
                className="w-full bg-red-600 hover:bg-red-750 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs py-3 rounded-xl shadow-md transition disabled:opacity-50"
              >
                {submittingLogin ? "Verifying Credentials..." : "Access My Dashboard"}
              </button>
            </form>

            <div className="text-center pt-2">
              <span className="text-slate-500 text-xs">Don't have an account? </span>
              <button
                onClick={() => setView("register")}
                className="text-red-650 text-red-600 font-extrabold text-xs hover:underline"
              >
                Sign Up Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. SEGMENTED REGISTER WIZARD */}
      {view === "register" && (
        <div className="min-h-screen flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-white via-slate-50 to-red-50/20 relative">
          <button
            type="button"
            onClick={() => setView("landing")}
            className="absolute top-6 left-6 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-2 rounded-xl shadow-sm transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </button>

          <div className="max-w-xl w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-6 md:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center border border-red-500 mx-auto shadow-md">
                <Heart className="w-6 h-6 text-white fill-white" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">Create Secured BloodLife Account</h2>
              <p className="text-xs text-slate-400">Join our Bangladesh hyper-local donor network</p>
            </div>

            {/* SEGMENTED ROLE SELECTION */}
            <div className="bg-slate-100 p-1 rounded-2xl flex border border-slate-150">
              <button
                type="button"
                id="select-role-donor"
                onClick={() => { setRegRole("donor"); setRegError(""); }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                  regRole === "donor" ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Register as Donor
              </button>
              <button
                type="button"
                id="select-role-hospital"
                onClick={() => { setRegRole("hospital"); setRegError(""); }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                  regRole === "hospital" ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Register as Hospital
              </button>
              <button
                type="button"
                id="select-role-patient"
                onClick={() => { setRegRole("patient"); setRegError(""); }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition ${
                  regRole === "patient" ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Patient/User
              </button>
            </div>

            {regError && (
              <div className="p-3.5 bg-red-50 border border-red-150 text-red-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
                <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-500" />
                {regError}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-4 font-sans">
              
              {/* COMMON FIELDS: Credentials */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Email Account
                  </label>
                  <input
                    type="email"
                    required
                    id="reg-email"
                    placeholder="e.g. user@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                    Security Password
                  </label>
                  <input
                    type="password"
                    required
                    id="reg-password"
                    placeholder="Must be Min 6 chars"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-bold font-mono"
                  />
                </div>
              </div>

              {/* ROLE SPECIFIC ONBOARDING FIELDS */}
              {regRole === "donor" && (
                <div className="space-y-4 mt-3 pt-3 border-t border-slate-50">
                  <div className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-red-650" /> Donor Specialized Profile
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Donor Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. S.M. Sayeem"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Blood Group</label>
                      <select
                        required
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                      >
                        <option value="">Choose</option>
                        {BLOOD_GROUPS.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Contact Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 017xxxxxxxx"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">District</label>
                      <select
                        required
                        value={district}
                        onChange={(e) => {
                          setDistrict(e.target.value);
                          setArea("");
                        }}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs"
                      >
                        <option value="">Choose District</option>
                        {Object.keys(DISTRICTS_DATA).map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Area</label>
                      <select
                        required
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        disabled={!district}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs disabled:opacity-50"
                      >
                        <option value="">Select Area</option>
                        {selectedRegisterAreas.map((a) => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {regRole === "hospital" && (
                <div className="space-y-4 mt-3 pt-3 border-t border-slate-50">
                  <div className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-indigo-650" /> Hospital Details & Coordinates
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Hospital Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Bangladesh General Hospital"
                        value={hospitalName}
                        onChange={(e) => setHospitalName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Duty Contact Person</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Munir Ahmed"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Hospital Hotline</label>
                      <input
                        type="tel"
                        required
                        placeholder="Hotline num"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">District</label>
                      <select
                        required
                        value={district}
                        onChange={(e) => {
                          setDistrict(e.target.value);
                          setArea("");
                        }}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs"
                      >
                        <option value="">District</option>
                        {Object.keys(DISTRICTS_DATA).map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Area</label>
                      <select
                        required
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        disabled={!district}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs disabled:opacity-50"
                      >
                        <option value="">Area</option>
                        {selectedRegisterAreas.map((a) => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Street Address</label>
                    <textarea
                      required
                      placeholder="e.g. 12/A, Dhanmondi, Dhaka"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs font-medium focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {regRole === "patient" && (
                <div className="space-y-4 mt-3 pt-3 border-t border-slate-50">
                  <div className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-teal-605 text-emerald-600" /> Patient / Family Profile details
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. K.M. Faisal"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Mobile Phone</label>
                      <input
                        type="tel"
                        required
                        placeholder="Mobile num"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">District</label>
                      <select
                        required
                        value={district}
                        onChange={(e) => {
                          setDistrict(e.target.value);
                          setArea("");
                        }}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                      >
                        <option value="">District</option>
                        {Object.keys(DISTRICTS_DATA).map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5">Area</label>
                      <select
                        required
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        disabled={!district}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2.5 text-xs disabled:opacity-50"
                      >
                        <option value="">Area</option>
                        {selectedRegisterAreas.map((a) => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                id="register-submit-btn"
                disabled={submittingReg}
                className="w-full bg-red-650 hover:bg-red-750 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs py-3 rounded-xl shadow-md transition disabled:opacity-50"
              >
                {submittingReg ? "Creating Security Profile..." : "Complete Registration & Launch"}
              </button>
            </form>

            <div className="text-center pt-2">
              <span className="text-slate-500 text-xs">Already have an account? </span>
              <button
                onClick={() => setView("login")}
                className="text-red-600 font-extrabold text-xs hover:underline animate-pulse"
              >
                Log In Here
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. DASHBOARD SELECTOR ROUTING BLOCK */}
      {view === "dashboard" && (
        <div className="min-h-screen bg-slate-50">
          {/* Main platform wrapper with top layout */}
          <header className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  onClick={() => setView("landing")}
                  className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition"
                >
                  <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white border border-red-500 shadow-sm">
                    <Heart className="w-5 h-5 fill-white text-white" />
                  </div>
                  <span className="text-lg font-black tracking-tight text-slate-900">
                    Blood<span className="text-red-600">Life</span>
                  </span>
                </div>
                
                <button
                  type="button"
                  onClick={() => setView("feed")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-100 rounded-xl transition cursor-pointer text-xs font-black uppercase tracking-wider"
                >
                  <Sparkles className="w-3.5 h-3.5 text-red-600" />
                  <span>Emergency Feed</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg uppercase tracking-wider text-[10px] font-bold border ${
                    userRole === "donor"
                      ? "bg-red-50 text-red-700 border-red-100"
                      : userRole === "hospital"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                      : userRole === "patient"
                      ? "bg-indigo-50 text-indigo-700 border-indigo-100"
                      : userRole === "admin"
                      ? "bg-purple-50 text-purple-700 border-purple-100"
                      : "bg-slate-100 text-slate-800 border-slate-200"
                  }`}>
                    {userRole || "Patient"}
                  </span>
                  <span className="hidden md:inline font-mono text-slate-500 text-xs bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
                    {user?.email}
                  </span>
                </div>
                
                <button
                  onClick={async () => {
                    await signOutUser();
                    setView("landing");
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-red-50 hover:text-red-700 hover:border-red-200 border border-slate-200 text-slate-600 rounded-xl transition-all duration-200 cursor-pointer text-xs font-bold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            </div>
          </header>

          {/* Render dashboard specialized to logged role */}
          {userRole === "donor" && <DonorDashboard />}
          {userRole === "hospital" && <HospitalDashboard />}
          {userRole === "patient" && <PatientDashboard />}
          {userRole === "admin" && <AdminDashboard />}
          {!userRole && <PatientDashboard />}
        </div>
      )}

      {/* 5. PUBLIC EMERGENCY FEED BLOCK */}
      {view === "feed" && (
        <div className="min-h-screen bg-slate-50">
          <header className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
              <div
                onClick={() => setView(user ? "dashboard" : "landing")}
                className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition"
              >
                <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white border border-red-500 shadow-sm">
                  <Heart className="w-5 h-5 fill-white text-white" />
                </div>
                <span className="text-lg font-black tracking-tight text-slate-900">
                  Blood<span className="text-red-600">Life</span>
                </span>
              </div>

              <div className="flex items-center gap-3">
                {user ? (
                  <>
                    <button
                      onClick={() => setView("dashboard")}
                      className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 text-xs font-black uppercase rounded-xl transition-all cursor-pointer"
                    >
                      Dashboard
                    </button>
                    <div className="hidden border-l border-slate-200 h-6 md:block"></div>
                    <span className="hidden md:inline font-mono text-slate-500 text-xs bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg font-semibold text-slate-700">
                      {user.email}
                    </span>
                    <button
                      onClick={async () => {
                        await signOutUser();
                        setView("landing");
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-rose-50 hover:text-red-700 hover:border-rose-200 border border-slate-200 text-slate-600 rounded-xl transition-all duration-200 cursor-pointer text-xs font-bold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Sign Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setView("login")}
                      className="text-slate-600 hover:text-slate-900 font-bold text-xs px-3 py-2 cursor-pointer"
                    >
                      Log In
                    </button>
                    <button
                      onClick={() => setView("register")}
                      className="bg-red-650 bg-red-600 hover:bg-red-700 text-white font-extrabold text-[11px] px-4 py-2 rounded-xl border border-red-500 transition-all cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </>
                )}
              </div>
            </div>
          </header>

          <EmergencyFeed onBackToHome={() => setView(user ? "dashboard" : "landing")} />
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
