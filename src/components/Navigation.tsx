import { 
  Home as HomeIcon, Hospital, ShoppingBag, MessageSquareDashed 
} from 'lucide-react';

interface NavigationProps {
  activeTab: 'home' | 'hospitals' | 'meds' | 'messages';
  onTabChange: (tab: 'home' | 'hospitals' | 'meds' | 'messages') => void;
  unreadCount?: number;
}

export default function Navigation({ activeTab, onTabChange, unreadCount = 0 }: NavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 z-40 pb-safe">
      <div className="max-w-7xl mx-auto flex items-stretch h-18 justify-around">
        
        {/* Home */}
        <button 
          onClick={() => onTabChange('home')}
          className={`flex-1 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'home' 
              ? "border-t-2 border-indigo-600 bg-slate-50/70 text-indigo-600 font-bold" 
              : "text-slate-500 hover:text-slate-900 border-t-2 border-transparent"
          }`}
        >
          <HomeIcon className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-wider uppercase mt-1 font-sans">Home</span>
        </button>

        {/* Hospitals */}
        <button 
          onClick={() => onTabChange('hospitals')}
          className={`flex-1 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'hospitals' 
              ? "border-t-2 border-indigo-600 bg-slate-50/70 text-indigo-600 font-bold" 
              : "text-slate-500 hover:text-slate-900 border-t-2 border-transparent"
          }`}
        >
          <Hospital className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-wider uppercase mt-1 font-sans">Hospitals</span>
        </button>

        {/* Meds */}
        <button 
          onClick={() => onTabChange('meds')}
          className={`flex-1 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'meds' 
              ? "border-t-2 border-indigo-600 bg-slate-50/70 text-indigo-600 font-bold" 
              : "text-slate-500 hover:text-slate-900 border-t-2 border-transparent"
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[10px] font-bold tracking-wider uppercase mt-1 font-sans">Meds</span>
        </button>

        {/* Messages */}
        <button 
          onClick={() => onTabChange('messages')}
          className={`flex-1 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
            activeTab === 'messages' 
              ? "border-t-2 border-indigo-600 bg-slate-50/70 text-indigo-600 font-bold" 
              : "text-slate-400 hover:text-slate-900 border-t-2 border-transparent"
          }`}
        >
          <div className="relative">
            <MessageSquareDashed className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white rounded-none text-[8px] font-bold px-1 min-w-4 h-4 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold tracking-wider uppercase mt-1 font-sans">Messages</span>
        </button>

      </div>
    </nav>
  );
}
