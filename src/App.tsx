import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, HeartPulse, ShieldAlert, Star, User, Settings, Check, 
  X, BadgeAlert, AlertCircle, Info, Landmark 
} from 'lucide-react';

// Components
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import HospitalsTracker from './components/HospitalsTracker';
import MedicineFinder from './components/MedicineFinder';
import SecureMessaging from './components/SecureMessaging';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'hospitals' | 'meds' | 'messages'>('home');
  const [patientName, setPatientName] = useState('Bemari');
  const [patientEmail, setPatientEmail] = useState('suzaelchoudhury777@gmail.com');
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [notifications, setNotifications] = useState<string[]>([
    "Dr. Arif posted chest test sheets in chat",
    "Prescription refill ready at City Central Pharmacy"
  ]);
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const [usernameInput, setUsernameInput] = useState('Bemari');
  const [userEmailInput, setUserEmailInput] = useState('suzaelchoudhury777@gmail.com');

  // Load patient metadata from injected email on start if match
  useEffect(() => {
    // If we have suzaelchoudhury777@gmail.com, we can pre-populate matching data
  }, []);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setPatientName(usernameInput);
    setPatientEmail(userEmailInput);
    setShowProfileDrawer(false);
  };

  const handleTabChange = (tab: 'home' | 'hospitals' | 'meds' | 'messages') => {
    setActiveTab(tab);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setShowNotificationPopup(false);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] font-sans pb-28">
      
      {/* Top App Bar Header as requested */}
      <header className="sticky top-0 w-full z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-24 flex justify-between items-center">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-10 h-10 bg-indigo-600 rounded-none rotate-45 flex items-center justify-center flex-shrink-0">
              <span className="-rotate-45 text-white font-black text-lg font-mono">+</span>
            </div>
            <div>
              <h1 className="font-bold text-lg text-slate-900 leading-none uppercase tracking-tight">
                Instant Healthcare
              </h1>
              <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mt-1">
                Network Service Finder
              </p>
            </div>
          </div>

          {/* Action Hubs */}
          <div className="flex items-center gap-6">
            
            {/* Live Data Feed indicator */}
            <div className="hidden md:flex flex-col items-end border-r border-slate-200 pr-6">
              <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Live Signal</span>
              <span className="text-xs font-mono font-bold text-indigo-600 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-none inline-block animate-pulse"></span>
                ACTIVE FEED
              </span>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setShowNotificationPopup(!showNotificationPopup)}
                className="p-3 bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-slate-400 rounded-none transition-colors duration-100 relative cursor-pointer"
              >
                <Bell className="w-4.5 h-4.5" />
                {notifications.length > 0 && (
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-indigo-600 rounded-none" />
                )}
              </button>

              <AnimatePresence>
                {showNotificationPopup && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-none p-4 w-72 z-50 text-left space-y-3 shadow-none"
                  >
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold text-slate-900 tracking-wider uppercase">Alerts ({notifications.length})</span>
                      {notifications.length > 0 && (
                        <button onClick={clearNotifications} className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold tracking-wider uppercase cursor-pointer">
                          Clear All
                        </button>
                      )}
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4 font-mono font-medium">NO SYSTEM NOTICES.</p>
                      ) : (
                        notifications.map((notif, idx) => (
                          <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-none text-xs leading-relaxed text-slate-600 flex gap-2">
                            <span className="w-2 h-2 bg-indigo-600 self-start mt-1" />
                            <span className="font-medium">{notif}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Account Profile Avatar */}
            <button 
              onClick={() => {
                setUsernameInput(patientName);
                setUserEmailInput(patientEmail);
                setShowProfileDrawer(true);
              }}
              className="w-11 h-11 bg-white border border-slate-200 p-0.5 rounded-none hover:border-indigo-600 active:scale-95 transition-all text-left cursor-pointer inline-block"
            >
              <img 
                alt="Account profile avatar" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDUNwWKGEkQL5GIZlOp9tQaGzdzmcKKs5GIM2A000cipTmGCPWYOxd4ju7lbTO3lsQD7vnwmH8R4FgOC1u0xI9Bd-LxQfozUJIdBNlQ-FU1LSzktOal2cJLQSA9mOETiAlf6JRuZIih13afQtcqFEy9TWTSMzCXc0CJ7gwIHdxqjTequ0qjsYFV0lghlwbp9zw5dPPtOaQx4-UiLLaDrgOTjEQksEi7Jojkmh0zgqrHEIbZoJMWKuw76Iu6XtnA__Ys3S_riqULGYc"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover filter grayscale contrast-125"
              />
            </button>

          </div>

        </div>
      </header>

      {/* Main Dynamic Workspace Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="w-full"
          >
            {activeTab === 'home' && (
              <Dashboard 
                onTabChange={handleTabChange} 
                patientName={patientName} 
              />
            )}
            
            {activeTab === 'hospitals' && (
              <HospitalsTracker />
            )}

            {activeTab === 'meds' && (
              <MedicineFinder />
            )}

            {activeTab === 'messages' && (
              <SecureMessaging 
                patientName={patientName} 
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Action Navigation */}
      <Navigation 
        activeTab={activeTab} 
        onTabChange={handleTabChange} 
        unreadCount={activeTab === 'messages' ? 0 : 2}
      />

      {/* PROFILE DRAWER OVERLAY */}
      <AnimatePresence>
        {showProfileDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
            {/* Backdrop click closer */}
            <div className="absolute inset-0" onClick={() => setShowProfileDrawer(false)} />
            
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full max-w-sm bg-white h-full relative z-10 border-l border-slate-200 p-6 flex flex-col justify-between rounded-none shadow-none"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                  <h3 className="font-bold text-slate-900 text-base uppercase tracking-tight flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-600" /> Citizen Demographics
                  </h3>
                  <button onClick={() => setShowProfileDrawer(false)} className="text-slate-400 hover:text-slate-900 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-center space-y-4">
                  <div className="w-20 h-20 rounded-none mx-auto border border-slate-200 p-1">
                    <img 
                      alt="Profile Account pic" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDUNwWKGEkQL5GIZlOp9tQaGzdzmcKKs5GIM2A000cipTmGCPWYOxd4ju7lbTO3lsQD7vnwmH8R4FgOC1u0xI9Bd-LxQfozUJIdBNlQ-FU1LSzktOal2cJLQSA9mOETiAlf6JRuZIih13afQtcqFEy9TWTSMzCXc0CJ7gwIHdxqjTequ0qjsYFV0lghlwbp9zw5dPPtOaQx4-UiLLaDrgOTjEQksEi7Jojkmh0zgqrHEIbZoJMWKuw76Iu6XtnA__Ys3S_riqULGYc"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover filter grayscale"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm uppercase tracking-tight">{patientName}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-1">{patientEmail}</p>
                  </div>
                </div>

                <form onSubmit={handleProfileSave} className="space-y-4 pt-4 border-t border-slate-200">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Interactive Citizen Name</label>
                    <input 
                      type="text" 
                      required
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none text-xs focus:ring-1 focus:ring-indigo-600 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Emergency Email Contact</label>
                    <input 
                      type="email" 
                      required
                      value={userEmailInput}
                      onChange={(e) => setUserEmailInput(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-none text-xs focus:ring-1 focus:ring-indigo-600 focus:outline-hidden"
                    />
                  </div>

                  <div className="flex gap-2 pt-3">
                    <button 
                      type="button" 
                      onClick={() => setShowProfileDrawer(false)}
                      className="flex-1 py-3 text-slate-600 border border-slate-200 rounded-none text-xs font-bold tracking-wider uppercase hover:bg-slate-50 cursor-pointer text-center"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-none text-xs font-bold tracking-wider uppercase cursor-pointer text-center"
                    >
                      Save Settings
                    </button>
                  </div>
                </form>
              </div>

              {/* Version Specs */}
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-none text-[10px] text-slate-450 space-y-1.5 font-mono">
                <span className="font-bold block text-slate-550 uppercase tracking-widest text-[9px]">CityHealth Connect</span>
                <div>Node ID: Cloud-Run-Sandbox</div>
                <div>Server Bind: 0.0.0.0:3000</div>
                <div>System State: Active (HIPAA Enforced)</div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
