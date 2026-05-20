import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Heart, ShoppingBag, MapPin, BadgePercent, ArrowRightLeft, 
  Sparkles, Check, FileText, UploadCloud, RefreshCw, X, HelpCircle, Eye 
} from 'lucide-react';
import { Medication, PriceComparison } from '../types';

export default function MedicineFinder() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [selectedMed, setSelectedMed] = useState<Medication | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<'Antibiotics' | 'Pain Relief' | 'Diabetes' | 'Vitamins' | string>('Antibiotics');
  
  // Interactive workflows
  const [selectedPharmacy, setSelectedPharmacy] = useState<PriceComparison | null>(null);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [syncPhase, setSyncPhase] = useState<'idle' | 'uploading' | 'parsing' | 'success'>('idle');
  const [prescriptionFile, setPrescribedFile] = useState<string | null>(null);
  const [directionsModal, setDirectionsModal] = useState(false);

  useEffect(() => {
    fetch('/api/medications')
      .then((res) => res.json())
      .then((data) => {
        setMedications(data);
        if (data.length > 0) {
          // pre-select Amoxicillin
          const amox = data.find((m: Medication) => m.name.toLowerCase().includes('amox')) || data[0];
          setSelectedMed(amox);
          setActiveCategory(amox.category);
        }
      })
      .catch((e) => console.error("Error loading medicines:", e));
  }, []);

  const toggleFavorite = (medId: string) => {
    if (favorites.includes(medId)) {
      setFavorites(prev => prev.filter(id => id !== medId));
    } else {
      setFavorites(prev => [...prev, medId]);
    }
  };

  const handleChipClick = (category: string) => {
    setActiveCategory(category);
    // Auto shift medicine preview to matching category
    const found = medications.find(m => m.category === category);
    if (found) {
      setSelectedMed(found);
    }
  };

  const filteredMedicines = medications.filter(m => {
    return m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           m.activeIngredient.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      triggerUploading(e.dataTransfer.files[0].name);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      triggerUploading(e.target.files[0].name);
    }
  };

  const triggerUploading = (fileName: string) => {
    setPrescribedFile(fileName);
    setSyncPhase('uploading');
    
    // Simulate real HIPAA complaint scan
    setTimeout(() => {
      setSyncPhase('parsing');
    }, 1500);

    setTimeout(() => {
      setSyncPhase('success');
      // Append a mock medication or alert user matching prescription medicine was scanned:
      // Amoxicillin or similar
      const foundMatch = medications.find(m => m.name === 'Amoxicillin');
      if (foundMatch) {
         setSelectedMed(foundMatch);
         setActiveCategory(foundMatch.category);
      }
    }, 3500);
  };

  const closeSyncModal = () => {
    setShowSyncModal(false);
    setSyncPhase('idle');
    setPrescribedFile(null);
  };

  const handleSelectPharmacy = (p: PriceComparison) => {
    setSelectedPharmacy(p);
    alert(`Successfully designated ${p.pharmacy} as your desired filling apothecary location for ${selectedMed?.name}! Standard pricing locked at ৳ ${p.price}.`);
  };  return (
    <div className="space-y-8" id="medicine-screen">
      
      {/* Search Header */}
      <div className="space-y-4">
        <div>
          <h2 className="font-bold text-2xl text-slate-900 uppercase tracking-tight">Medicine Finder</h2>
          <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-1">
            Compare molecule alternatives & locking clinical dispensary pricing
          </p>
        </div>
        
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input 
            type="text"
            placeholder="SEARCH MEDICINE MOLECULE NAME (E.G., AMOXICILLIN)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-none focus:outline-hidden focus:ring-1 focus:ring-slate-900 placeholder-slate-400 uppercase tracking-wider inline-block font-mono"
          />
        </div>

        {/* Categories chips (Antibiotics, Pain Relief, Diabetes, Vitamins) */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {['Antibiotics', 'Pain Relief', 'Diabetes', 'Vitamins'].map((cat) => (
            <button
              key={cat}
              onClick={() => handleChipClick(cat)}
              className={`px-5 py-2 rounded-none text-[10px] font-bold tracking-widest uppercase cursor-pointer transition-colors whitespace-nowrap border ${
                activeCategory === cat
                  ? "bg-slate-900 text-white border-slate-950"
                  : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout containing Medication focus details and prices */}
      {selectedMed ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Block: Medicine Card Details */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-none border border-slate-200 p-5 flex flex-col justify-between">
              
              {/* Product Visual */}
              <div className="relative overflow-hidden rounded-none h-48 bg-slate-50 border border-slate-200 mb-4 group grayscale contrast-110 brightness-95">
                <img 
                  alt={selectedMed.name}
                  src={selectedMed.imageUrl}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                />
                
                {/* Category tag */}
                <span className="absolute top-3 left-3 bg-slate-900 border border-slate-700 text-white text-[8px] font-bold px-2.5 py-1 rounded-none uppercase tracking-widest font-mono">
                  {selectedMed.category}
                </span>
              </div>

              <div>
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                      {selectedMed.name}
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono mt-0.5">{selectedMed.subtitle}</p>
                  </div>
                  
                  <button 
                    onClick={() => toggleFavorite(selectedMed.id)}
                    className="p-2 border border-slate-200 hover:bg-slate-50 rounded-none transition-all cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${
                      favorites.includes(selectedMed.id) 
                        ? "text-red-650 fill-current scale-105" 
                        : "text-slate-400"
                    } transition-all`} />
                  </button>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  <div>
                    <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-widest font-mono">Active Molecule Ingredient</span>
                    <p className="text-xs font-bold text-slate-700 uppercase mt-0.5">{selectedMed.activeIngredient}</p>
                  </div>

                  {/* Brand Option Grids consistent with screenshot 1 */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-none">
                      <span className="text-[8px] font-bold text-indigo-700 uppercase block tracking-widest font-mono">Generic Compound</span>
                      <span className="text-xs font-bold text-slate-900 uppercase mt-0.5 block">{selectedMed.genericOption}</span>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-none">
                      <span className="text-[8px] font-bold text-indigo-900 uppercase block tracking-widest font-mono">Primary Brand name</span>
                      <span className="text-xs font-bold text-slate-950 uppercase mt-0.5 block">{selectedMed.brandName}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated searching quick matches if typing */}
            {searchQuery && (
              <div className="bg-slate-50 text-slate-600 p-4 rounded-none border border-slate-200 text-xs space-y-2">
                <span className="font-bold text-slate-400 text-[9px] block uppercase tracking-widest font-mono">OTHER SELECTION RELEVANCES ({filteredMedicines.length})</span>
                <div className="flex gap-2 flex-wrap">
                  {filteredMedicines.map(m => (
                    <button 
                      key={m.id}
                      onClick={() => { setSelectedMed(m); setActiveCategory(m.category); }}
                      className="bg-white border border-slate-200 text-slate-800 text-[10px] uppercase font-bold tracking-wider rounded-none p-1.5 px-3 hover:bg-slate-100 cursor-pointer"
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Block: Pharmacy comparison list & Bottom Sync Prescription */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Pharmacy Price comparison panel */}
            <div className="bg-white rounded-none border border-slate-200 p-5 space-y-4">
              <div className="flex justify-between items-baseline mb-2">
                <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider">APOTHECARY PRICE COMPARATIVE</h4>
                <span className="text-[9px] font-bold text-slate-400 font-mono uppercase tracking-widest">LOCKED 12M AGO</span>
              </div>

              <div className="space-y-3.5 divide-y divide-slate-150">
                {selectedMed.priceComparison.map((pc, idx) => (
                  <div key={idx} className={`pt-3.5 flex justify-between items-center gap-3 first:pt-0 border-t-0`}>
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-white border border-slate-200 text-slate-900 rounded-none">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 text-xs block leading-tight uppercase font-mono tracking-tight">{pc.pharmacy}</span>
                        <div className="flex items-center gap-1 mt-1">
                          <span className={`w-1.5 h-1.5 rounded-none ${
                            pc.statusColor === 'green' 
                              ? "bg-emerald-600" 
                              : pc.statusColor === 'yellow' 
                                ? "bg-amber-400 animate-pulse" 
                                : "bg-red-500"
                          }`} />
                          <span className="text-[9px] text-slate-400 font-bold uppercase font-mono">{pc.status} • {pc.distance}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex flex-col items-end gap-1">
                      <span className="text-sm font-extrabold text-slate-950 font-mono leading-none">৳ {pc.price}</span>
                      {pc.statusColor === 'red' ? (
                        <span className="text-[9px] font-bold text-red-500 uppercase tracking-widest font-mono">OUT OF STOCK</span>
                      ) : (
                        <button 
                          onClick={() => handleSelectPharmacy(pc)}
                          className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-bold tracking-widest uppercase rounded-none transition-all cursor-pointer leading-tight font-mono"
                        >
                          LOCK CO-CODE
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Nearest active dispensary marker on Screenshot 1 */}
              <div className="bg-slate-950 text-white rounded-none p-4 flex justify-between items-center relative overflow-hidden mt-2 border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-white/10 rounded-none text-slate-200 border border-white/10">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[8px] font-bold text-slate-400 block tracking-widest leading-none mb-1 font-mono">PRIMARY NEAREST DISPENSARY</span>
                    <span className="font-bold text-white text-xs block uppercase tracking-tight">{selectedMed.nearestPharmacy.name}</span>
                    <span className="text-[9px] text-slate-300 font-mono block mt-1">{selectedMed.nearestPharmacy.walkTime} walk • {selectedMed.nearestPharmacy.availability}</span>
                  </div>
                </div>

                <button 
                  onClick={() => setDirectionsModal(true)}
                  className="bg-white hover:bg-slate-100 text-slate-900 font-bold text-[9px] tracking-widest uppercase px-3.5 py-2 rounded-none transition-all cursor-pointer font-mono"
                >
                  GET ROUTE
                </button>
              </div>
            </div>

            {/* Need a Refill Blue component */}
            <div className="bg-[#111c34] rounded-none p-5 text-white flex flex-col justify-between gap-4 border border-slate-200 relative overflow-hidden">
              <div className="space-y-1.5 relative z-10">
                <h4 className="font-bold text-sm uppercase tracking-wider text-white">Need an active prescription refill?</h4>
                <p className="text-xs text-slate-400 font-mono leading-relaxed max-w-sm">
                  Connect your digital clinically verified prescription to automate dispatch, parse generic molecules, and lock prices.
                </p>
              </div>

              <button 
                onClick={() => setShowSyncModal(true)}
                className="bg-white hover:bg-slate-150 text-slate-900 font-bold text-xs py-3 rounded-none w-full flex items-center justify-center gap-1.5 uppercase tracking-widest font-mono transition-all z-10 cursor-pointer border border-slate-200"
              >
                <RefreshCw className="w-4 h-4 animate-spin-slow" /> Sync Prescription file
              </button>

              {/* Styling background vector blob */}
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500 rounded-none opacity-5 blur-xl pointer-events-none" />
            </div>

          </div>

        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-none border border-slate-250 text-slate-400 text-xs font-mono">LOADING MEDICAL DATABASE LINE...</div>
      )}

      {/* MODAL: Upload / Sync Prescription */}
      <AnimatePresence>
        {showSyncModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-905/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-none p-6 max-w-md w-full space-y-4 shadow-none border border-slate-200"
            >
              <div className="flex justify-between items-center border-b pb-3 border-slate-250">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                  <FileText className="w-5 h-5 text-indigo-600" /> Digital Prescription Sync
                </h3>
                <button onClick={closeSyncModal} className="text-slate-400 hover:text-slate-905 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {syncPhase === 'idle' && (
                <div 
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-slate-200 rounded-none p-8 text-center space-y-3 hover:border-slate-450 transition-colors cursor-pointer relative"
                >
                  <UploadCloud className="w-10 h-10 text-indigo-600 mx-auto animate-pulse" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 uppercase tracking-wide">Drag &amp; Drop prescription files here</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">supports digital PDF, PNG, JPG logs (max 5mb)</p>
                  </div>
                  
                  <span className="text-[10px] text-slate-400 block font-mono">or</span>
                  
                  <label className="inline-block px-4 py-2 bg-slate-100 border border-slate-200 text-slate-800 text-[10px] font-bold uppercase tracking-widest font-mono hover:bg-slate-200 cursor-pointer transition-colors mt-2 rounded-none">
                    Browse File System
                    <input 
                      type="file" 
                      className="hidden" 
                      accept=".pdf,.png,.jpg,.jpeg" 
                      onChange={handleFileSelect}
                    />
                  </label>
                </div>
              )}

              {syncPhase === 'uploading' && (
                <div className="text-center py-6 space-y-4">
                  <RefreshCw className="w-10 h-10 text-indigo-600 mx-auto animate-spin" />
                  <div>
                    <p className="font-bold text-xs uppercase tracking-wider">Uploading Prescription Document</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">{prescriptionFile || "parsing file data..."}</p>
                  </div>
                  <div className="h-1.5 text-indigo-100 bg-slate-100 rounded-none overflow-hidden w-2/3 mx-auto">
                    <div className="h-full bg-slate-900 w-1/2 animate-pulse" />
                  </div>
                </div>
              )}

              {syncPhase === 'parsing' && (
                <div className="text-center py-6 space-y-4">
                  <Sparkles className="w-10 h-10 text-amber-500 mx-auto animate-bounce" />
                  <div>
                    <p className="font-bold text-xs uppercase tracking-wider">AI Clinical Scanner Decoding</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">CROSS MATCHING MOLECULES IN REGISTERED PHARMACY REGISTRY...</p>
                  </div>
                  <p className="text-[9px] text-indigo-600 font-mono tracking-wider font-bold uppercase bg-indigo-50 p-2 border border-indigo-100">MATCH: Amoxicillin Trihydrate Compound</p>
                </div>
              )}

              {syncPhase === 'success' && (
                <div className="text-center py-6 space-y-4">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 border border-emerald-250 rounded-none flex items-center justify-center mx-auto">
                    <Check className="w-5 h-5 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 uppercase tracking-tight">VERIFICATION COMPLETED</p>
                    <p className="text-xs text-slate-400 font-mono mt-1">Prescription vetted and verified on clinical records.</p>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-none text-left text-xs text-slate-800 font-mono">
                    <strong>VETTED FORMULA:</strong> {selectedMed.name} ({selectedMed.activeIngredient})
                  </div>
                  
                  <button 
                    onClick={closeSyncModal}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-none text-xs font-bold tracking-widest uppercase cursor-pointer"
                  >
                    View Locked Pricing Lines
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}

        {/* Directions Drawer Modal */}
        {directionsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-905/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-white rounded-none p-6 max-w-md w-full space-y-4 border border-slate-205"
            >
              <div className="flex justify-between items-center border-b pb-3 border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight flex items-center gap-1.5">
                  <MapPin className="w-5 h-5 text-indigo-600" /> Walk Route Directions
                </h3>
                <button onClick={() => setDirectionsModal(false)} className="text-slate-400 hover:text-slate-905 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-xs text-slate-400 font-mono">
                  Routing path safely calculated from current device residence to **{selectedMed.nearestPharmacy.name}**.
                </p>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-none space-y-3 text-left">
                  <span className="text-[10px] font-bold text-slate-900 block uppercase tracking-widest font-mono">SUGGESTED GPS ROUTE SEQUENCE</span>
                  <div className="text-xs text-slate-600 space-y-2 font-mono uppercase text-[9px] tracking-wide">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-slate-900 rounded-none" />
                      <span>Start: Device residence Kajolshah Road</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-slate-400 rounded-none" />
                      <span>Walk 400 meters toward Medical Hospital turn</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-emerald-600 rounded-none animate-pulse" />
                      <span>Destination: City Pharma (arrived in 8 mins)</span>
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setDirectionsModal(false)}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-none text-xs font-bold tracking-widest uppercase cursor-pointer"
              >
                Close Routing Guide
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
