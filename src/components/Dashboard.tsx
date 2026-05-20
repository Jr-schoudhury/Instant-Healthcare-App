import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, Heart, CirclePlus, Activity, Eye, Download, ChevronRight, 
  Calendar, Clock, User, CheckCircle, ShieldAlert, Navigation, 
  MapPin, PhoneCall, Check, X, ClipboardList 
} from 'lucide-react';
import { Appointment, VitalsDay } from '../types';

interface DashboardProps {
  onTabChange: (tab: 'home' | 'hospitals' | 'meds' | 'messages') => void;
  patientName: string;
}

export default function Dashboard({ onTabChange, patientName }: DashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [vitals, setVitals] = useState<VitalsDay[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Interactive Modal states
  const [emergencyModal, setEmergencyModal] = useState<'none' | 'ambulance' | 'poison'>('none');
  const [ambulanceTimer, setAmbulanceTimer] = useState(240); // 4 minutes timer
  const [showHistory, setShowHistory] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [checkedInList, setCheckedInList] = useState<string[]>([]);
  
  // Booking Form State
  const [bookDoctor, setBookDoctor] = useState('Dr. Sadik Belal Sadi');
  const [bookDept, setBookDept] = useState('Cardiology Department, City Central');
  const [bookTime, setBookTime] = useState('Tomorrow, 2:30 PM');
  const [bookType, setBookType] = useState('In-person');

  useEffect(() => {
    // Load initial data from endpoints
    fetch('/api/appointments')
      .then((res) => res.json())
      .then((data) => setAppointments(data))
      .catch((e) => console.error("Error loading appointments:", e));

    fetch('/api/vitals')
      .then((res) => res.json())
      .then((data) => {
        setVitals(data);
        setLoading(false);
      })
      .catch((e) => console.error("Error loading vitals:", e));
  }, []);

  // Emergency dispatch ticker
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (emergencyModal === 'ambulance' && ambulanceTimer > 0) {
      interval = setInterval(() => {
        setAmbulanceTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [emergencyModal, ambulanceTimer]);

  const triggerCheckIn = (apptId: string, doctorName: string) => {
    if (checkedInList.includes(apptId)) return;
    setCheckedInList((prev) => [...prev, apptId]);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          doctorName: bookDoctor,
          department: bookDept,
          time: bookTime,
          type: bookType
        })
      });
      const data = await response.json();
      setAppointments((prev) => [data, ...prev]);
      setShowBookModal(false);
    } catch (err) {
      console.error("Booking error:", err);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const downloadLabPDF = () => {
    // Create actual simulated text PDF download
    const content = `CITYHEALTH CONNECT - CLINICAL LAB REPORT
Patient Name: ${patientName}
Status: HEALTHY & ACTIVE
Recorded Date: May 18, 2026

TEST PANEL - METRICS SUMMARY:
=========================
Heart Rate: 72 bpm (Normal Range: 60-100)
Blood Pressure: 120/80 mmHg (Optimal resting systolic/diastolic)
Oxygen Saturation: 98% (Healthy blood oxygen levels)
Total Steps Tracked: 8,400 daily index

LAB METHODOLOGY:
Standardized laser hematology scan. 
No pathogenic markers or trace anomalies detected.
Doctor-In-Charge: Dr. Suzael Choudhury, Chief Coordinator.
`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Lab_Report_${patientName.replace(/\s+/g, '_')}_V7.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const currentVitals = vitals[vitals.length - 1] || {
    heartRate: 72,
    bloodPressure: "120/80",
    oxygen: 98,
    steps: 8400
  };

  return (
    <div className="space-y-8" id="dashboard-screen">
      {/* Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-2xl text-slate-900 uppercase tracking-tight">Welcome, {patientName}</h2>
          <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-1">Global Health Status Monitoring & Clinical Log Access</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-none">
          <span className="w-2.5 h-2.5 bg-emerald-600 rounded-none animate-pulse" />
          <span className="text-[10px] uppercase tracking-wider font-bold">STATUS: ADHERENT & HEALTHY</span>
        </div>
      </section>

      {/* Emergency One-Tap Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Ambulance */}
        <button 
          onClick={() => { setAmbulanceTimer(240); setEmergencyModal('ambulance'); }}
          className="flex items-center gap-4 p-6 bg-red-700 hover:bg-red-800 text-white rounded-none border border-red-850 transition-all text-left group cursor-pointer"
        >
          <div className="p-3 bg-white/10 rounded-none group-hover:scale-105 transition-transform border border-white/20">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[9px] font-bold tracking-widest uppercase opacity-80">EMERGENCY SYSTEM</p>
            <p className="text-lg font-bold tracking-tight uppercase">DISPATCH AMBULANCE</p>
          </div>
        </button>

        {/* ER Availability */}
        <button 
          onClick={() => onTabChange('hospitals')}
          className="flex items-center gap-4 p-6 bg-slate-900 hover:bg-slate-800 text-white rounded-none border border-slate-950 transition-all text-left group cursor-pointer"
        >
          <div className="p-3 bg-white/10 rounded-none group-hover:scale-105 transition-transform border border-white/20">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[9px] font-bold tracking-widest uppercase opacity-80">LIVE TRAFFIC STREAM</p>
            <p className="text-lg font-bold tracking-tight uppercase">ER AVAILABILITY</p>
          </div>
        </button>

        {/* Poison Control */}
        <button 
          onClick={() => setEmergencyModal('poison')}
          className="flex items-center gap-4 p-6 bg-indigo-900 hover:bg-indigo-950 text-white rounded-none border border-indigo-950 transition-all text-left group cursor-pointer"
        >
          <div className="p-3 bg-white/10 rounded-none group-hover:scale-105 transition-transform border border-white/20">
            <PhoneCall className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-[9px] font-bold tracking-widest uppercase opacity-80">24/7 TOXICOLOGY HELP</p>
            <p className="text-lg font-bold tracking-tight uppercase">POISON CONTROL</p>
          </div>
        </button>
      </section>

      {/* Main Content Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Health Snapshot Vitals */}
        <section className="lg:col-span-8 bg-white p-6 rounded-none border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Heart className="w-4 h-4 text-red-600 fill-current animate-pulse" />
                Live Health Snapshot
              </h3>
              <button 
                onClick={() => setShowHistory(true)}
                className="text-indigo-600 font-bold text-xs hover:text-indigo-800 flex items-center gap-1.5 uppercase tracking-wider cursor-pointer"
              >
                <Eye className="w-4 h-4" /> View History log
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-none">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">HEART RATE</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2.5xl font-bold text-slate-900 font-mono tracking-tight">{currentVitals.heartRate}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">bpm</span>
                </div>
                <div className="mt-3.5 h-1.5 bg-slate-200 rounded-none overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-none" style={{ width: `${(currentVitals.heartRate / 120) * 100}%` }} />
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-none">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">BLOOD PRESSURE</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-slate-900 font-mono tracking-tight">{currentVitals.bloodPressure}</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase font-mono">mmHg</span>
                </div>
                <div className="mt-4.5 h-1.5 bg-slate-200 rounded-none overflow-hidden">
                  <div className="h-full bg-slate-900 rounded-none w-full" />
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-none">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">OXYGEN SAT.</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2.5xl font-bold text-slate-900 font-mono tracking-tight">{currentVitals.oxygen}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">%</span>
                </div>
                <div className="mt-3.5 h-1.5 bg-slate-200 rounded-none overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-none" style={{ width: `${currentVitals.oxygen}%` }} />
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-none">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">STEPS TODAY</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2.5xl font-bold text-slate-900 font-mono tracking-tight">{(currentVitals.steps / 1000).toFixed(1)}k</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">steps</span>
                </div>
                <div className="mt-3.5 h-1.5 bg-slate-200 rounded-none overflow-hidden">
                  <div className="h-full bg-slate-700 rounded-none" style={{ width: `${Math.min((currentVitals.steps / 10000) * 100, 100)}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-5 bg-slate-50 hover:bg-slate-100 transition-colors rounded-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-200">
            <div className="flex gap-4 items-center">
              <div className="w-12 h-12 bg-white border border-slate-200 rounded-none flex items-center justify-center text-slate-900">
                <ClipboardList className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="font-bold text-slate-900 text-sm uppercase tracking-tight">Latest Lab Results Available</p>
                <p className="text-xs text-slate-400 font-mono mt-0.5">Routine Scan Report - Verified & Active file</p>
              </div>
            </div>
            <button 
              onClick={downloadLabPDF}
              className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-none text-xs font-bold tracking-widest uppercase transition-transform cursor-pointer w-full sm:w-auto text-center animate-none"
            >
              <Download className="w-3.5 h-3.5 inline mr-1" /> Download TXT FILE
            </button>
          </div>
        </section>

        {/* Upcoming Appointments */}
        <section className="lg:col-span-4 bg-white p-6 rounded-none border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Clinic Visits</h3>
              <button 
                onClick={() => setShowBookModal(true)}
                className="py-1.5 px-3 bg-white border border-slate-200 hover:border-slate-400 text-slate-900 font-bold text-[10px] tracking-widest uppercase flex items-center gap-1 cursor-pointer rounded-none"
              >
                <CirclePlus className="w-3.5 h-3.5 text-indigo-600" /> Book Visit
              </button>
            </div>

            <div className="space-y-4 max-h-[290px] overflow-y-auto pr-1">
              {appointments.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs font-mono">NO CLINICAL VISIT LOGS REGISTERED.</div>
              ) : (
                appointments.map((appt) => {
                  const isCheckedIn = checkedInList.includes(appt.id);
                  return (
                    <div 
                      key={appt.id} 
                      className="p-4 border border-slate-200 hover:border-slate-400 rounded-none hover:bg-slate-50/50 transition-colors cursor-pointer"
                    >
                      <div className="flex justify-between items-start mb-2 flex-wrap gap-1">
                        <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" /> {appt.time}
                        </span>
                        <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none ${
                          isCheckedIn 
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200" 
                            : appt.type === 'Remote' 
                              ? "bg-amber-50 text-amber-700 border border-amber-200" 
                              : "bg-indigo-50 text-indigo-800 border border-indigo-200"
                        }`}>
                          {isCheckedIn ? "Ready" : appt.type}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-xs uppercase tracking-tight">{appt.doctorName}</h4>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{appt.department}</p>
                      
                      {appt.canCheckIn && (
                        <div className="mt-3">
                          <button 
                            disabled={isCheckedIn}
                            onClick={() => triggerCheckIn(appt.id, appt.doctorName)}
                            className={`w-full py-2.5 rounded-none text-[10px] font-bold tracking-widest uppercase transition-all ${
                              isCheckedIn 
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed" 
                                : "bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
                            }`}
                          >
                            {isCheckedIn ? (
                              <span className="flex items-center justify-center gap-1 font-mono text-[9px]">
                                <Check className="w-3 h-3" /> Checked In (#Room 402)
                              </span>
                            ) : "Activate Check-in"}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
          
          <button 
            onClick={() => onTabChange('hospitals')}
            className="w-full mt-4 py-3 bg-white text-slate-800 hover:bg-slate-50 font-bold text-[10px] tracking-widest uppercase rounded-none transition-colors border border-slate-200"
          >
            Review Network Partners
          </button>
        </section>

      </div>

      {/* Secondary Resources Widget Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
        
        {/* Manage Medication Refills Banner */}
        <div 
          onClick={() => onTabChange('meds')}
          className="relative rounded-none h-44 group overflow-hidden cursor-pointer border border-slate-200"
        >
          <img 
            alt="Medications" 
            src="https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&q=80&w=800"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover grayscale contrast-110 brightness-75 transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 bg-slate-900/95 p-4 border-t border-slate-700">
            <h3 className="text-white font-bold text-sm uppercase tracking-wider">Manage Clinical Medications</h3>
            <p className="text-slate-300 text-[10px] font-mono mt-1">2 REFILL BATCHES VERIFIED FOR DISPATCH ONLINE</p>
          </div>
        </div>

        {/* Find Care Near You Banner */}
        <div 
          onClick={() => onTabChange('hospitals')}
          className="relative rounded-none h-44 group overflow-hidden cursor-pointer border border-slate-200"
        >
          <img 
            alt="Health Services waiting room" 
            src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=800"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover grayscale contrast-110 brightness-75 transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 bg-indigo-950/95 p-4 border-t border-indigo-900">
            <h3 className="text-white font-bold text-sm uppercase tracking-wider">Geographic Care finder</h3>
            <p className="text-indigo-200 text-[10px] font-mono mt-1">12 REGISTERED CLINICAL WARDS & EMERGENCY OUTPOSTS</p>
          </div>
        </div>
      </section>

      {/* MODAL: Emergency Response */}
      <AnimatePresence>
        {emergencyModal === 'ambulance' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-905/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-none p-6 max-w-md w-full text-center space-y-4 shadow-none border border-slate-200"
            >
              <div className="w-16 h-16 bg-red-100/50 text-red-600 rounded-none flex items-center justify-center mx-auto">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-red-700 uppercase tracking-tight">Ambulance Dispatched</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                A high-speed cardiac care unit is on its route to your registered location. Current tracking shows the emergency team is in Kajolshah area.
              </p>
              
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-none font-mono">
                <span className="text-[10px] text-slate-400 uppercase block tracking-widest mb-1.5">TIME TO ARRIVAL</span>
                <span className="text-3xl font-bold text-slate-850">{formatTime(ambulanceTimer)}</span>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => setEmergencyModal('none')}
                  className="flex-1 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-none text-xs tracking-wider uppercase cursor-pointer"
                >
                  Dismiss Overlay
                </button>
                <a 
                  href="tel:+88017000000"
                  className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-none text-xs tracking-wider uppercase text-center inline-block"
                >
                  Call Dispatch Direct
                </a>
              </div>
            </motion.div>
          </div>
        )}

        {emergencyModal === 'poison' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-905/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-none p-6 max-w-md w-full text-center space-y-4 border border-slate-200"
            >
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-none flex items-center justify-center mx-auto">
                <PhoneCall className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-indigo-900 uppercase tracking-tight">Poison Help Hotline</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                You are about to dial the Sylhet Poison Control Advisory. Specialist clinicians are available 24/7 inside the central hospital network for ingestion support.
              </p>
              
              <div className="bg-[#dae2ff] p-3 rounded-none text-slate-900 text-xs font-bold font-mono border border-indigo-200">
                HOTLINE BIND: +880-1793-100100
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setEmergencyModal('none')}
                  className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-none text-xs font-bold tracking-wider uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    alert("Simulating emergency call setup to poison hotline...");
                    setEmergencyModal('none');
                  }}
                  className="flex-1 py-3 bg-slate-900 text-white rounded-none text-xs font-bold tracking-wider uppercase cursor-pointer"
                >
                  Dial Now
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* MODAL: Historical Vitals */}
        {showHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-905/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-none p-6 max-w-xl w-full space-y-4 border border-slate-200"
            >
              <div className="flex justify-between items-center border-b pb-3 border-slate-200">
                <h3 className="text-base font-bold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                  <Activity className="w-5 h-5 text-indigo-600" /> Metrics Vitals Log History
                </h3>
                <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-slate-905 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-slate-400 font-mono">
                  Daily vital readings taken in Sylhet clinic or synchronized from health wearable device index.
                </p>

                {/* Vitals Table */}
                <div className="overflow-x-auto border border-slate-200 rounded-none divide-y divide-slate-100">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 font-bold uppercase text-[9px] tracking-widest text-slate-400">
                      <tr>
                        <th className="p-3">Date</th>
                        <th className="p-3">BP (mmHg)</th>
                        <th className="p-3">HR (bpm)</th>
                        <th className="p-3">Oxygen (%)</th>
                        <th className="p-3">Steps</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600 font-mono">
                      {vitals.map((v, i) => (
                        <tr key={i} className="hover:bg-slate-50/50">
                          <td className="p-3 font-semibold text-slate-900 font-sans text-xs">{v.date}</td>
                          <td className="p-3">{v.bloodPressure}</td>
                          <td className="p-3">{v.heartRate}</td>
                          <td className="p-3">{v.oxygen}%</td>
                          <td className="p-3">{v.steps.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Simple Sparkline Visualisations using SVG */}
                <div className="pt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 font-mono">Resting Heart Rate Spectrum</span>
                  <div className="h-16 w-full bg-slate-50 rounded-none border border-slate-250 border-dashed flex items-end p-2 justify-between">
                    {vitals.map((val, idx) => {
                      const minHr = 60, maxHr = 90;
                      const ratio = (val.heartRate - minHr) / (maxHr - minHr);
                      const heightPercent = Math.max(10, Math.min(ratio * 100, 100));
                      return (
                        <div key={idx} className="flex flex-col items-center flex-1 group relative">
                          <div 
                            className="bg-indigo-600 group-hover:bg-indigo-700 w-5 flex items-center justify-center transition-all cursor-pointer" 
                            style={{ height: `${heightPercent}%`, minHeight: '14px' }}
                          >
                            <span className="text-[9px] text-white font-mono font-bold">{val.heartRate}</span>
                          </div>
                          <span className="text-[9px] text-slate-400 mt-1 font-mono">{val.date.split(" ")[1]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              <div className="pt-3 border-t border-slate-200 text-right">
                <button 
                  onClick={() => setShowHistory(false)}
                  className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold tracking-widest uppercase rounded-none cursor-pointer"
                >
                  Close History
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* MODAL: Book Appointment */}
        {showBookModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-905/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-none p-6 max-w-md w-full space-y-4 border border-slate-200"
            >
              <div className="flex justify-between items-center border-b pb-3 border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                  <Calendar className="w-5 h-5 text-indigo-600" /> Book Health Consultation
                </h3>
                <button onClick={() => setShowBookModal(false)} className="text-slate-400 hover:text-slate-905 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Select Professional</label>
                  <select 
                    value={bookDoctor}
                    onChange={(e) => {
                      setBookDoctor(e.target.value);
                      if (e.target.value.includes("Sadik")) {
                        setBookDept("Cardiology Department, City Central");
                      } else if (e.target.value.includes("Lahibur")) {
                        setBookDept("General Practice - Video Visit");
                      } else if (e.target.value.includes("Arif")) {
                        setBookDept("Cardiac Speciality Clinic");
                      } else {
                        setBookDept("Family Wellness Council");
                      }
                    }}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-none bg-slate-50 focus:outline-hidden focus:ring-1 focus:ring-indigo-600 inline-block"
                  >
                    <option value="Dr. Sadik Belal Sadi">Dr. Sadik Belal Sadi (Cardiology)</option>
                    <option value="Dr. Lahibur Rahman Chowdhury">Dr. Lahibur Rahman Chowdhury (General Practice)</option>
                    <option value="Dr. Arif Shahriar">Dr. Arif Shahriar (Cardiac Surgery)</option>
                    <option value="Dr. Suzael Choudhury">Dr. Suzael Choudhury (Internal Medicine / Consults)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">Clinic Department / Branch</label>
                  <input 
                    type="text" 
                    readOnly 
                    value={bookDept}
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-none bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Time Slots</label>
                    <select 
                      value={bookTime}
                      onChange={(e) => setBookTime(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-none bg-slate-50 focus:outline-hidden focus:ring-1 focus:ring-indigo-600 inline-block"
                    >
                      <option value="Tomorrow, 10:30 AM">Tomorrow, 10:30 AM</option>
                      <option value="Tomorrow, 2:30 PM">Tomorrow, 2:30 PM</option>
                      <option value="Oct 24, 2:15 PM">Oct 24, 2:15 PM</option>
                      <option value="Oct 28, 11:00 AM">Oct 28, 11:00 AM</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">Visit Type</label>
                    <select 
                      value={bookType} 
                      onChange={(e) => setBookType(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-none bg-slate-50 focus:outline-hidden focus:ring-1 focus:ring-indigo-600 inline-block"
                    >
                      <option value="In-person">In-person Visit</option>
                      <option value="Remote">Remote Video</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => setShowBookModal(false)}
                    className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-none text-xs font-bold tracking-wider uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-none text-xs font-bold tracking-wider uppercase cursor-pointer"
                  >
                    Confirm Booking
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
