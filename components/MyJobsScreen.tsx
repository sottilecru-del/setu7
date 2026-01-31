
import React from 'react';
import { Job, WorkHistoryItem } from '../App';

interface MyJobsScreenProps {
  userRole: string;
  history: WorkHistoryItem[];
  onJobClick: (job: any) => void;
}

const MyJobsScreen: React.FC<MyJobsScreenProps> = ({ userRole, history, onJobClick }) => {
  const isWorker = userRole === 'worker';
  
  // Filter for display: Worker sees accepted/ongoing, Employer sees posted/managing
  const displayItems = isWorker 
    ? history.filter(h => h.status !== 'posted')
    : history.filter(h => h.status === 'posted' || h.status === 'ongoing');

  return (
    <div className="flex-1 flex flex-col bg-[#fdf8f2] h-full overflow-hidden">
      {/* Header */}
      <div className="bg-[#e45d1a] pt-12 pb-5 px-6 flex items-center justify-between text-white shadow-lg flex-shrink-0 z-20">
        <div className="w-8"></div>
        <h1 className="text-2xl font-black font-hindi tracking-wide">
          {isWorker ? 'मेरे काम' : 'मेरे पोस्ट किए गए काम'}
        </h1>
        <div className="w-8"></div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-4 pb-32 touch-pan-y relative z-10">
        {displayItems.length > 0 ? (
          displayItems.map(item => (
            <div 
              key={item.id} 
              onClick={() => onJobClick(item)}
              className="bg-white rounded-[32px] p-5 flex items-center justify-between shadow-sm border border-gray-50 active:scale-[0.98] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center text-3xl shadow-inner group-active:scale-95 transition-transform">
                   {isWorker ? '👷' : '🏗️'}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 font-hindi leading-tight">{item.role}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[#4b830d] font-black text-sm">{item.price}</span>
                    <div className="w-1 h-1 bg-gray-200 rounded-full"></div>
                    <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{item.status === 'posted' ? 'LIVE' : 'ACTIVE'}</span>
                  </div>
                </div>
              </div>

              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-[#e45d1a] group-hover:bg-[#e45d1a] group-hover:text-white transition-colors">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-6 opacity-40">
             <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center text-6xl shadow-inner grayscale">
               {isWorker ? '💼' : '📋'}
             </div>
             <div className="space-y-2">
                <p className="text-2xl font-black font-hindi text-gray-800">अभी कोई काम नहीं है</p>
                <p className="text-sm font-hindi text-gray-500">
                  {isWorker 
                    ? 'काम ढूंढें टैब पर जाकर अपनी पसंद का काम चुनें' 
                    : 'नया काम पोस्ट करने के लिए प्रोफाइल या होम स्क्रीन पर जाएँ'}
                </p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyJobsScreen;
