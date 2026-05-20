import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, ShieldCheck, Lock, PlusCircle, Video, Phone, MoreVertical, 
  Send, Paperclip, ChevronLeft, Download, CheckCheck, Bot, RefreshCw, X,
  FileText
} from 'lucide-react';
import { ChatChannel, ChatMessage } from '../types';

interface SecureMessagingProps {
  patientName: string;
}

export default function SecureMessaging({ patientName }: SecureMessagingProps) {
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<ChatChannel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'consultations' | 'requests'>('consultations');
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'doctors'>('all');
  
  // Send state
  const [inputText, setInputText] = useState('');
  const [aiIsTyping, setAiIsTyping] = useState(false);
  const [callModal, setCallModal] = useState<'none' | 'audio' | 'video'>('none');
  const [callStatus, setCallStatus] = useState('Connecting SecurLine...');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    // Auto Scroll to bottom whenever chatHistory or typing states increment
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChannel?.chatHistory, aiIsTyping]);

  const loadMessages = () => {
    fetch('/api/messages')
      .then((res) => res.json())
      .then((data) => {
        setChannels(data);
        if (data.length > 0) {
          // pre-select Dr. Suzael
          const dSuzael = data.find((c: ChatChannel) => c.id === 'consult-4') || data[0];
          setSelectedChannel(dSuzael);
        }
      })
      .catch((e) => console.error("Error loading chat channels:", e));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedChannel) return;

    const textToSend = inputText.trim();
    setInputText('');

    // Optimistically update frontend state
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const patientMsg: ChatMessage = { sender: 'patient', text: textToSend, time: timeStr };

    setSelectedChannel(prev => {
      if (!prev) return null;
      return {
        ...prev,
        time: timeStr,
        lastMessage: textToSend,
        chatHistory: [...prev.chatHistory, patientMsg]
      };
    });

    // Update in channels list
    setChannels(prev => {
      return prev.map(c => {
        if (c.id === selectedChannel.id) {
          return {
            ...c,
            time: timeStr,
            lastMessage: textToSend,
            chatHistory: [...c.chatHistory, patientMsg]
          };
        }
        return c;
      });
    });

    if (selectedChannel.id === 'consult-ai') {
      setAiIsTyping(true);
    }

    try {
      const response = await fetch(`/api/messages/${selectedChannel.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: textToSend })
      });
      const data = await response.json();
      
      // Fetch fresh list from server to capture automated replies after quick offset delay
      setTimeout(() => {
        fetch('/api/messages')
          .then(res => res.json())
          .then(refreshed => {
            setChannels(refreshed);
            const updatedChan = refreshed.find((c: ChatChannel) => c.id === selectedChannel.id);
            if (updatedChan) {
              setSelectedChannel(updatedChan);
            }
            setAiIsTyping(false);
          });
      }, selectedChannel.id === 'consult-ai' ? 2500 : 3000);

    } catch (err) {
      console.error("Error transmitting clinical message:", err);
      setAiIsTyping(false);
    }
  };

  // Switch Selected Channel safe and discharge unread badgify
  const handleSelectChannel = (channel: ChatChannel) => {
    setSelectedChannel(channel);
    // Optimistically clean unread
    setChannels(prev => {
      return prev.map(c => {
        if (c.id === channel.id) {
          return { ...c, unread: false };
        }
        return c;
      });
    });
  };

  // Filter channels
  const filteredChannels = channels.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.specialty.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesCategory = true;
    if (activeFilter === 'unread') {
      matchesCategory = c.unread;
    } else if (activeFilter === 'doctors') {
      matchesCategory = !c.name.includes("HOSPITAL");
    }

    return matchesSearch && matchesCategory;
  });

  const triggerVideoSuite = (type: 'audio' | 'video') => {
    setCallModal(type);
    setCallStatus("Vetting security protocol...");
    setTimeout(() => {
      setCallStatus("Dialling clinical network...");
    }, 1200);
    setTimeout(() => {
      setCallStatus("No response. Recipient is currently performing surgery.");
    }, 3800);
  };

  return (
    <div className="space-y-6" id="messages-screen">
      
      {/* Encryption Banner Header */}
      <div className="border border-slate-200 bg-slate-50 px-4 py-3 rounded-none flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-slate-900" />
          <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">Secure HIPAA Health Messaging Bridge</span>
        </div>
        
        <div className="flex items-center gap-1.5 text-xs text-slate-900 font-extrabold bg-white border border-slate-200 px-3 py-1 rounded-none font-mono uppercase tracking-wider">
          <Lock className="w-3.5 h-3.5 text-slate-900" /> End-to-End Encrypted
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
        
        {/* Left Side: Consultation selection Feed */}
        <div className="lg:col-span-5 space-y-4 flex flex-col pt-1">
          <div className="flex justify-between items-center">
            <h3 className="text-slate-900 font-bold text-sm uppercase tracking-tight">Consultation Bridge</h3>
            <button 
              onClick={() => {
                const aiChan = channels.find(c => c.id === 'consult-ai');
                if (aiChan) handleSelectChannel(aiChan);
              }}
              className="p-1.5 px-3 bg-slate-900 text-white hover:bg-slate-850 rounded-none text-[10px] font-bold tracking-widest uppercase flex items-center gap-1 cursor-pointer font-mono border border-slate-950"
            >
              <PlusCircle className="w-3.5 h-3.5" /> AI CARE UNIT
            </button>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-none text-xs border border-slate-200">
            <button 
              onClick={() => setActiveTab('consultations')}
              className={`flex-1 py-1.5 rounded-none font-bold uppercase text-[10px] tracking-widest transition-all ${
                activeTab === 'consultations' ? "bg-slate-900 text-white" : "bg-white text-slate-500 hover:text-slate-700 border border-slate-200"
              }`}
            >
              My consultations
            </button>
            <button 
              onClick={() => setActiveTab('requests')}
              className={`flex-1 py-1.5 rounded-none font-bold uppercase text-[10px] tracking-widest transition-all ${
                activeTab === 'requests' ? "bg-slate-900 text-white" : "bg-white text-slate-500 hover:text-slate-700 border border-slate-200"
              }`}
            >
              Hospital Requests
            </button>
          </div>

          {activeTab === 'consultations' ? (
            <div className="space-y-3 flex-1 flex flex-col">
              
              {/* Search Inbox */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="QUERY CONSULTANTS..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-[11px] font-mono pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-none placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-slate-900 uppercase tracking-wider inline-block"
                />
              </div>

              {/* All / Unread / Doctors filters */}
              <div className="flex gap-1.5">
                {(['all', 'unread', 'doctors'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-3 py-1.5 rounded-none text-[9px] uppercase tracking-widest font-bold transition-all cursor-pointer border ${
                      activeFilter === filter 
                        ? "bg-slate-100 text-slate-900 border-slate-450" 
                        : "bg-white hover:bg-slate-50 text-slate-400 border-slate-200"
                    }`}
                  >
                    {filter === 'all' ? "All Inbox" : filter === 'unread' ? "Unread (2)" : "Doctors"}
                  </button>
                ))}
              </div>

              {/* Consultation Channel Feed */}
              <div className="space-y-2 max-h-[410px] overflow-y-auto pr-1">
                {filteredChannels.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-xs">No conversations fit filter bounds.</div>
                ) : (
                  filteredChannels.map((chan) => {
                    const isSelected = selectedChannel && selectedChannel.id === chan.id;
                    return (
                      <div 
                        key={chan.id}
                        onClick={() => handleSelectChannel(chan)}
                        className={`p-3 rounded-none border cursor-pointer transition-all flex gap-3 relative overflow-hidden ${
                          isSelected 
                            ? "bg-slate-50 border-slate-900" 
                            : "bg-white border-slate-200 hover:bg-slate-50/20"
                        }`}
                      >
                        {/* Selected channel border indicator */}
                        {isSelected && (
                          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-slate-900" />
                        )}

                        <div className="relative flex-shrink-0">
                          <img 
                            src={chan.avatarUrl} 
                            alt={chan.name}
                            className="w-10 h-10 rounded-none object-cover border border-slate-200"
                          />
                          <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-none border border-white ${
                            chan.id === 'consult-ai' || chan.id === 'consult-4' 
                              ? "bg-emerald-600 animate-pulse" 
                              : "bg-slate-400"
                          }`} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h4 className="font-bold text-xs text-slate-900 truncate uppercase tracking-tight">{chan.name}</h4>
                            <span className="text-[9px] font-mono text-slate-400">{chan.time}</span>
                          </div>
                          
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-1 leading-none">{chan.specialty}</p>
                          <p className={`text-[11px] truncate uppercase font-mono tracking-tight ${chan.unread ? "font-bold text-slate-900" : "text-slate-500"}`}>
                            {chan.lastMessage}
                          </p>
                        </div>

                        {/* Unread badge indicator */}
                        {chan.unread && (
                          <div className="w-2.5 h-2.5 rounded-none bg-slate-900 absolute top-4 right-4 animate-pulse" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-none p-8 text-center text-slate-400 text-xs font-mono uppercase tracking-wide shadow-none">
              No pending requests from clinical laboratories or hospital care coordinators found.
            </div>
          )}
        </div>

        {/* Right Side: Active conversation Chat Window */}
        <div className="lg:col-span-7 bg-white rounded-none border border-slate-200 overflow-hidden flex flex-col justify-between shadow-none">
          {selectedChannel ? (
            <>
              {/* Chat Active Header */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <img 
                    src={selectedChannel.avatarUrl} 
                    alt={selectedChannel.name}
                    className="w-10 h-10 rounded-none object-cover border border-slate-200"
                  />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm leading-tight flex items-center gap-1.5 uppercase tracking-tight">
                      {selectedChannel.id === 'consult-ai' && <Bot className="w-4 h-4 text-slate-950 animate-pulse" />}
                      {selectedChannel.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 font-bold uppercase font-mono flex items-center gap-1.5 tracking-wider mt-0.5">
                      <span className={`w-1.5 h-1.5 rounded-none ${
                        selectedChannel.id === 'consult-ai' || selectedChannel.id === 'consult-4' 
                          ? "bg-emerald-600 animate-pulse" 
                          : "bg-slate-400"
                      }`} />
                      {selectedChannel.specialty}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => triggerVideoSuite('audio')}
                    className="p-2 hover:bg-slate-200 rounded-none text-slate-900 border border-slate-200 bg-white cursor-pointer"
                    title="Audio SecurCall"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => triggerVideoSuite('video')}
                    className="p-2 hover:bg-slate-200 rounded-none text-slate-900 border border-slate-200 bg-white cursor-pointer"
                    title="Video SecurConsultation"
                  >
                    <Video className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chat Messages Body Scrollboard */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[380px] min-h-[320px] bg-slate-50/20">
                {selectedChannel.chatHistory.map((msg, idx) => {
                  const isPatient = msg.sender === 'patient';
                  return (
                    <div 
                      key={idx} 
                      className={`flex ${isPatient ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] rounded-none p-3.5 space-y-1 ${
                        isPatient 
                          ? 'bg-slate-950 border border-slate-950 text-white' 
                          : 'bg-white border border-slate-200 text-slate-900'
                      }`}>
                        <p className="text-xs sm:text-sm whitespace-pre-line leading-relaxed">{msg.text}</p>
                        
                        <div className={`flex items-center justify-end gap-1 text-[9px] font-mono ${
                          isPatient ? 'text-slate-300' : 'text-slate-400'
                        }`}>
                          <span>{msg.time}</span>
                          {isPatient && <CheckCheck className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Patient File Attachments on chat feed */}
                {selectedChannel.fileAttachment && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-none p-3 flex items-center justify-between gap-4 max-w-sm">
                      <div className="flex items-center gap-2">
                        <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-none text-slate-800">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900 uppercase tracking-tight">{selectedChannel.fileAttachment.name}</p>
                          <p className="text-[9px] text-slate-450 font-mono mt-0.5">{selectedChannel.fileAttachment.size} • {selectedChannel.fileAttachment.type}</p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => alert("Simulating HIPAA secure file decrypting & downloading...")}
                        className="p-1.5 hover:bg-slate-100 border border-slate-200 rounded-none text-slate-900 bg-white cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Gemini AI Bot Typing Indicator loop */}
                {aiIsTyping && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 border border-slate-200 rounded-none p-3 flex items-center gap-2 text-slate-550 font-mono text-[10px] uppercase tracking-wide">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-850" />
                      <span>HealBot AI Advisor is analyzing symptoms...</span>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => alert("Strict HIPAA rules only support document pdf uploads via target Refill sync.")}
                  className="p-2.5 hover:bg-slate-100 rounded-none text-slate-700 border border-slate-200 bg-white cursor-pointer"
                  title="Attach secure docs"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="TYPE A HIPAA-SECURED TRANSMITTAL MESSAGE..."
                  className="flex-1 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-none focus:outline-hidden focus:ring-1 focus:ring-slate-900 inline-block placeholder-slate-400 uppercase tracking-wider font-mono text-[11px]"
                />

                <button 
                  type="submit"
                  disabled={!inputText.trim() || aiIsTyping}
                  className="p-3 bg-slate-900 hover:bg-slate-805 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-none transition-all active:scale-95 cursor-pointer font-mono text-xs uppercase font-bold tracking-widest px-4 border border-slate-950"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2 text-slate-400 font-mono uppercase text-xs">
              <PlusCircle className="w-12 h-12 text-slate-300" />
              <p className="font-bold">No active consultant designated</p>
              <p className="text-[10px] max-w-xs mt-1 leading-relaxed">Pick a clinical doctor from left tray feed to establish a securLine connection block.</p>
            </div>
          )}
        </div>

      </div>

      {/* Call Connecting dialogue overlays */}
      <AnimatePresence>
        {callModal !== 'none' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-905/40 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="bg-slate-950 text-white rounded-none p-6 max-w-sm w-full text-center space-y-6 shadow-none border border-slate-800 relative"
            >
              <button 
                onClick={() => setCallModal('none')} 
                className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-3">
                <div className="w-14 h-14 bg-white/10 text-white rounded-none border border-white/10 flex items-center justify-center mx-auto relative">
                  {callModal === 'video' ? <Video className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
                  <span className="absolute inset-0 rounded-none border border-white animate-ping opacity-30" />
                </div>
                
                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 tracking-widest uppercase font-mono">
                    HIPAA CALL ROUTER SECURLINE
                  </h3>
                  <h4 className="text-base font-bold text-white uppercase tracking-tight mt-1">
                    {selectedChannel ? selectedChannel.name : "Physician Consult"}
                  </h4>
                </div>
              </div>

              <div className="bg-black p-4 rounded-none border border-slate-850">
                <p className="text-xs font-mono text-slate-300 animate-pulse uppercase tracking-wide">{callStatus}</p>
              </div>

              <button 
                onClick={() => setCallModal('none')}
                className="w-full py-3 bg-red-700 hover:bg-red-800 text-white text-[11px] font-bold tracking-widest uppercase rounded-none transition-all cursor-pointer font-mono border border-red-900"
              >
                End SecurCall
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
