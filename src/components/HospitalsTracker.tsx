import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, SlidersHorizontal, Navigation, Bed, User, ChevronRight, 
  MapPin, Clock, Star, Phone, CheckCircle, Shield, Sparkles 
} from 'lucide-react';
import { Hospital } from '../types';

export default function HospitalsTracker() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChip, setActiveChip] = useState<'all' | 'emergency' | 'maternity'>('all');
  const [useGeoLocation, setUseGeoLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  
  // Custom filter attributes
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [minAvailableBeds, setMinAvailableBeds] = useState(0);

  useEffect(() => {
    fetch('/api/hospitals')
      .then((res) => res.json())
      .then((data) => {
        setHospitals(data);
        if (data.length > 0) {
          setSelectedHospital(data[0]); // Default selected hospital for detail map expansion
        }
      })
      .catch((e) => console.error("Error loading hospitals:", e));
  }, []);

  // Use GeoLocation handling
  const handleLocationToggle = () => {
    if (useGeoLocation) {
      setUseGeoLocation(false);
      setUserLocation(null);
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setUserLocation({ lat, lng });
          setUseGeoLocation(true);
          
          // Re-calculate mock distances based on user actual position
          setHospitals((prev) => {
            return prev.map(h => {
              // rough distance calculation relative to Sylhet Center (24.8949, 91.8687) if user is elsewhere
              const dLat = lat - h.lat;
              const dLng = lng - h.lng;
              const distanceKm = Math.sqrt(dLat * dLat + dLng * dLng) * 111;
              return {
                ...h,
                distance: `${(distanceKm * 0.621371).toFixed(1)} miles away`
              };
            });
          });
        },
        (error) => {
          console.warn("Geolocation permission blocked or slow. Defaulting to Sylhet Central GPS coordinates.");
          setUseGeoLocation(true);
          setUserLocation({ lat: 24.8949, lng: 91.8687 });
        }
      );
    } else {
      alert("Geolocation is not supported by your browser sandbox.");
    }
  };

  // Filters logic
  const filteredHospitals = hospitals.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          h.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    let matchesCategory = true;
    if (activeChip === 'emergency') {
      matchesCategory = h.tags.some(t => t.includes('ER') || t.includes('Trauma'));
    } else if (activeChip === 'maternity') {
      matchesCategory = h.tags.some(t => t.includes('Maternity') || t.includes('NICU'));
    }

    const matchesBeds = h.bedsCount >= minAvailableBeds;

    return matchesSearch && matchesCategory && matchesBeds;
  });

  return (
    <div className="space-y-8" id="hospitals-screen">
      
      {/* Header section */}
      <div>
        <h2 className="font-bold text-2xl text-slate-900 uppercase tracking-tight">Hospital Resource Tracker</h2>
        <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-1">
          City Grid Capacity & Clinical Service Status Stream
        </p>
      </div>

      {/* Search and Filters Strip */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input 
              type="text"
              placeholder="SEARCH FACILITIES OR SPECIALTIES (E.G., ER, CARDIOLOGY)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-none focus:outline-hidden focus:ring-1 focus:ring-slate-900 placeholder-slate-400 uppercase tracking-wider inline-block font-mono"
            />
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              className={`p-3 px-5 text-xs font-bold rounded-none border flex items-center gap-1.5 transition-colors cursor-pointer uppercase tracking-widest ${
                showFiltersPanel 
                  ? "bg-slate-900 border-slate-950 text-white" 
                  : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" /> FILTERS
            </button>

            <button 
              onClick={handleLocationToggle}
              className={`p-3 px-5 text-xs font-bold rounded-none flex items-center gap-1.5 cursor-pointer transition-all active:scale-100 uppercase tracking-widest border ${
                useGeoLocation 
                  ? "bg-slate-900 text-white border-slate-950 hover:bg-slate-800" 
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Navigation className={`w-4 h-4 ${useGeoLocation ? "animate-pulse fill-current" : ""}`} /> 
              {useGeoLocation ? "GPS ACTIVE" : "USE LOCATION"}
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters Panel */}
        <AnimatePresence>
          {showFiltersPanel && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-white border border-slate-200 rounded-none p-5 space-y-3">
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-widest font-mono">Filters Config Panel</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-slate-500 block mb-1 font-bold uppercase tracking-wider font-mono">Minimum Bed Access count ({minAvailableBeds}+)</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="40" 
                      value={minAvailableBeds}
                      onChange={(e) => setMinAvailableBeds(parseInt(e.target.value))}
                      className="w-full accent-slate-900 inline-block"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => { setMinAvailableBeds(0); setSearchQuery(''); setActiveChip('all'); }}
                      className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest font-mono cursor-pointer"
                    >
                      Clear All Filters
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          <button 
            onClick={() => setActiveChip('all')}
            className={`px-5 py-2 rounded-none text-[10px] font-bold tracking-widest uppercase cursor-pointer transition-colors whitespace-nowrap border ${
              activeChip === 'all' 
                ? "bg-slate-900 text-white border-slate-950" 
                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50/80"
            }`}
          >
            All Facilities
          </button>
          <button 
            onClick={() => setActiveChip('emergency')}
            className={`px-5 py-2 rounded-none text-[10px] font-bold tracking-widest uppercase cursor-pointer transition-colors whitespace-nowrap border ${
              activeChip === 'emergency' 
                ? "bg-slate-900 text-white border-slate-950" 
                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50/80"
            }`}
          >
            Emergency &amp; ER
          </button>
          <button 
            onClick={() => setActiveChip('maternity')}
            className={`px-5 py-2 rounded-none text-[10px] font-bold tracking-widest uppercase cursor-pointer transition-colors whitespace-nowrap border ${
              activeChip === 'maternity' 
                ? "bg-slate-900 text-white border-slate-950" 
                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50/80"
            }`}
          >
            Maternity Care
          </button>
        </div>
      </div>

      {/* Main Grid: Hospital Feed and Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Hospital List */}
        <div className="lg:col-span-7 space-y-4">
          {filteredHospitals.length === 0 ? (
            <div className="bg-white rounded-none p-12 text-center border border-slate-200 text-slate-400 text-xs font-mono">
              NO FACILITIES MATCH THE SEARCH SPECIFICATIONS.
            </div>
          ) : (
            filteredHospitals.map((hospital) => {
              const matchesSelected = selectedHospital && selectedHospital.id === hospital.id;
              return (
                <div 
                  key={hospital.id}
                  onClick={() => setSelectedHospital(hospital)}
                  className={`bg-white p-5 rounded-none border transition-all cursor-pointer ${
                    matchesSelected 
                      ? "ring-1 ring-slate-900 border-slate-900 bg-slate-50/50" 
                      : "border-slate-200 hover:border-slate-400"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <div>
                      <h4 className="font-bold text-slate-950 text-base uppercase tracking-tight">{hospital.name}</h4>
                      <p className="text-xs text-slate-400 font-mono flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-indigo-600" /> {hospital.distance} • {hospital.address}
                      </p>
                    </div>

                    {/* Status Pill */}
                    <span className={`text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-none whitespace-nowrap border ${
                      hospital.statusColor === 'green'
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : hospital.statusColor === 'blue'
                          ? "bg-indigo-55 text-indigo-900 border-indigo-200"
                          : "bg-slate-50 text-slate-600 border-slate-200"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-none inline-block mr-1.5 ${
                        hospital.statusColor === 'green'
                          ? "bg-emerald-600"
                          : hospital.statusColor === 'blue'
                            ? "bg-indigo-600 animate-pulse"
                            : "bg-slate-400"
                      }`} />
                      {hospital.status}
                    </span>
                  </div>

                  {/* Resource Counters */}
                  <div className="grid grid-cols-2 gap-3 my-4 bg-slate-50 p-3 rounded-none border border-slate-200">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-white border border-slate-200 text-slate-700 rounded-none">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 uppercase font-bold block leading-none mb-0.5 font-mono">Clinicians</span>
                        <span className="text-xs font-bold text-slate-900 uppercase tracking-tight font-sans">{hospital.doctorsCount} Active</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-white border border-slate-200 text-slate-700 rounded-none">
                        <Bed className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 uppercase font-bold block leading-none mb-0.5 font-mono">Vacant Beds</span>
                        <span className="text-xs font-bold text-slate-900 uppercase tracking-tight font-sans">{hospital.bedsCount} Beds</span>
                      </div>
                    </div>
                  </div>

                  {/* Tags & Action Container */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-3 flex-wrap gap-2">
                    <div className="flex gap-1.5">
                      {hospital.tags.map((tag, idx) => (
                        <span key={idx} className="bg-slate-100 border border-slate-200 text-[8px] font-bold text-slate-500 uppercase tracking-widest px-2 py-0.5 rounded-none font-mono">
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    <button 
                      onClick={() => setSelectedHospital(hospital)}
                      className="p-1.5 px-3.5 text-[9px] font-bold tracking-widest uppercase bg-slate-900 text-white hover:bg-slate-800 rounded-none transition-all inline-flex items-center gap-1 cursor-pointer"
                    >
                      Review Feed <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Side: Blueprint Spatial live tracking Map */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Animated Interactive SVG Map visualization */}
          <div className="bg-slate-950 text-white p-5 rounded-none border border-slate-800 flex flex-col justify-between overflow-hidden relative h-[380px]">
            
            {/* Live Tracking Header Badge */}
            <div className="absolute top-4 left-4 bg-emerald-950/80 text-emerald-400 border border-emerald-800 px-2.5 py-1 rounded-none text-[8px] font-bold tracking-widest uppercase flex items-center gap-1.5 z-10 font-mono">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-none animate-ping" />
              LIVE GRID TRACKING
            </div>

            <div className="absolute top-4 right-4 bg-slate-900 text-slate-400 border border-slate-800 px-2 py-1 rounded-none text-[9px] font-mono z-10 uppercase tracking-widest">
              Sylhet Metronet
            </div>

            {/* Custom SVG Spatial Mesh resembling Screenshot 3 bottom image */}
            <div className="flex-1 flex items-center justify-center relative mt-6 select-none">
              
              {/* Core Map Grid Matrix Map projection */}
              <svg viewBox="0 0 400 300" className="w-full h-full max-h-[300px] text-slate-800">
                {/* Isometric Matrix grid lines */}
                <g stroke="#1e293b" strokeWidth="1" opacity="0.4">
                  {[...Array(9)].map((_, i) => (
                    <line key={`v-${i}`} x1={i * 50} y1="0" x2={i * 50} y2="300" />
                  ))}
                  {[...Array(7)].map((_, i) => (
                    <line key={`h-${i}`} x1="0" y1={i * 50} x2="400" y2={i * 50} />
                  ))}
                </g>

                {/* Simulated blueprint vector roads */}
                <path d="M 0,150 L 400,150" stroke="#334155" strokeWidth="4" opacity="0.4" />
                <path d="M 200,0 L 200,300" stroke="#334155" strokeWidth="4" opacity="0.4" />
                <path d="M 50,0 Q 150,150 350,300" stroke="#1e293b" strokeWidth="2.5" fill="none" opacity="0.3" />

                {/* Hospital Pins from databases */}
                {hospitals.map((h, index) => {
                  const offsets = [
                    { x: 140, y: 110 }, // Osmani
                    { x: 260, y: 190 }, // Popular
                    { x: 180, y: 170 }  // Oasis
                  ];
                  const pos = offsets[index] || { x: 200, y: 150 };
                  const isSelected = selectedHospital && selectedHospital.id === h.id;

                  return (
                    <g 
                      key={h.id} 
                      className="cursor-pointer group"
                      onClick={() => setSelectedHospital(h)}
                    >
                      {/* Pulsing indicator ring */}
                      {isSelected && (
                        <circle 
                          cx={pos.x} 
                          cy={pos.y} 
                          r="18" 
                          fill="none" 
                          stroke="#6366f1" 
                          strokeWidth="1.5"
                          className="animate-ping"
                          opacity="0.8"
                        />
                      )}
                      
                      {/* Outer Pin Body */}
                      <circle 
                        cx={pos.x} 
                        cy={pos.y} 
                        r={isSelected ? "11" : "8"} 
                        className="transition-all duration-300 rounded-none"
                        fill={isSelected ? "#4f46e5" : "#1e293b"} 
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      
                      {/* Medical Cross Sign */}
                      <path 
                        d={`M ${pos.x - 4},${pos.y} L ${pos.x + 4},${pos.y} M ${pos.x},${pos.y - 4} L ${pos.x},${pos.y + 4}`} 
                        stroke="#ffffff" 
                        strokeWidth="1.5" 
                      />

                      {/* Tooltip on hovering pin */}
                      <text 
                        x={pos.x} 
                        y={pos.y - 15} 
                        className="text-[9px] font-bold fill-white text-center opacity-0 group-hover:opacity-100 transition-opacity font-mono uppercase tracking-widest" 
                        textAnchor="middle"
                        style={{ filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.8))' }}
                      >
                        {h.name.split(" ")[0]}
                      </text>
                    </g>
                  );
                })}

                {/* User pulsing GPS Tracker if enabled */}
                {useGeoLocation && (
                  <g>
                    <circle cx="200" cy="150" r="24" fill="none" stroke="#6ae1ff" strokeWidth="1" className="animate-pulse" opacity="0.6" />
                    <circle cx="200" cy="150" r="8" fill="#5dd6f3" stroke="#ffffff" strokeWidth="1.5" />
                    <text x="200" y="132" className="text-[8px] font-bold fill-[#6ae1ff] font-mono tracking-wider uppercase" textAnchor="middle">YOUR POSITION</text>
                  </g>
                )}
              </svg>
            </div>

            {/* Selected Hospital Overlay info card inside the map */}
            {selectedHospital && (
              <div className="bg-slate-900 border border-slate-805 p-3.5 rounded-none space-y-2 backdrop-blur-xs relative z-10 transition-all text-left">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[8px] font-bold text-teal-400 block tracking-widest uppercase leading-none mb-1 font-mono">SELECTED UNIT REPORT</span>
                    <h5 className="text-white font-bold text-xs uppercase tracking-tight leading-tight">{selectedHospital.name}</h5>
                    <p className="text-slate-400 text-[10px] mt-0.5">{selectedHospital.address}</p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-300 bg-slate-800 px-2.5 py-1 rounded-none self-start border border-slate-700">
                    {selectedHospital.distance}
                  </span>
                </div>

                <div className="flex gap-2 text-[10px] border-t border-slate-800 pt-2 flex-wrap text-slate-300">
                  <div className="flex items-center gap-1 font-mono uppercase">
                    <CheckCircle className="w-3.5 h-3.5 text-[#5dd6f3]" />
                    <span>Specialties: {selectedHospital.tags.join(" • ")}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Support Guidance */}
          <div className="bg-slate-50 border border-slate-200 rounded-none p-4 flex gap-3 text-xs">
            <Shield className="w-5 h-5 text-slate-900 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900 uppercase tracking-tight">Direct Dispatch & Routing Protocols</p>
              <p className="text-xs text-slate-500 font-mono mt-0.5 leading-relaxed">
                To route emergency ambulance crews directly to your residence, select the GEO GPS option above or trigger the ONE-TAP ambulance dispatcher on the clinical home console.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
