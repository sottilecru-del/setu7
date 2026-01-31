
import React, { useState, useEffect, useRef } from 'react';

interface LocationTrackingProps {
  onBack: () => void;
  job?: any;
  workerName?: string;
  userRole?: 'worker' | 'contractor' | 'employer';
  onReached?: () => void;
}

const LocationTracking: React.FC<LocationTrackingProps> = ({ onBack, job, workerName, userRole = 'worker', onReached }) => {
  const [timeLeft, setTimeLeft] = useState(240); // 4 minutes
  const [isSharing, setIsSharing] = useState(userRole !== 'worker'); // Contractor starts in 'view' mode
  const [hasReached, setHasReached] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100 for path simulation
  const [distanceLeft, setDistanceLeft] = useState(2.1);
  const [eta, setEta] = useState(10);
  const [isAutoDetecting, setIsAutoDetecting] = useState(false);
  
  // Simulation for movement and auto-reach logic
  useEffect(() => {
    if (isSharing && !hasReached) {
      setIsAutoDetecting(true);
      const interval = setInterval(() => {
        setProgress(prev => {
          const next = prev + 0.4; // Slightly slower, more realistic movement
          
          const currentDistance = Math.max(0, 2.1 - (2.1 * (next / 100)));
          setDistanceLeft(currentDistance);
          setEta(Math.max(0, Math.ceil(10 - (10 * (next / 100)))));

          // AUTO-REACH LOGIC:
          // If distance is less than 0.05km (50 meters), trigger auto-reach
          if (currentDistance <= 0.02 || next >= 100) {
            clearInterval(interval);
            setTimeout(() => handleReached(), 500); // Small delay for visual satisfaction
            return 100;
          }
          return next;
        });
      }, 400); 
      return () => clearInterval(interval);
    }
  }, [isSharing, hasReached]);

  useEffect(() => {
    if (timeLeft <= 0 || hasReached) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, hasReached]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartTrip = () => {
    setIsSharing(true);
  };

  const handleReached = () => {
    setHasReached(true);
    if (onReached && userRole === 'worker') onReached();
  };

  // Helper to calculate marker position along a hypothetical "Uber-like" route
  const getMarkerPos = (p: number) => {
    let x, y;
    if (p < 30) {
      x = 280;
      y = 450 - (p / 30) * 100;
    } else if (p < 60) {
      const localP = (p - 30) / 30;
      x = 280 - localP * 150;
      y = 350;
    } else {
      const localP = (p - 60) / 40;
      x = 130 - localP * 30;
      y = 350 - localP * 250;
    }
    return { x, y };
  };

  const markerPos = getMarkerPos(progress);

  return (
    <div className="flex-1 flex flex-col bg-[#fdf8f2] h-full relative overflow-hidden">
      {/* Reached Success Overlay - Auto Triggered */}
      {hasReached && (
        <div className="absolute inset-0 bg-[#4b830d]/95 z-[100] flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-500 backdrop-blur-md">
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-2xl animate-bounce">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#4b830d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <h2 className="text-5xl font-black text-white font-hindi mb-4 uppercase tracking-tighter">सफलता!</h2>
          <div className="bg-white/20 px-6 py-2 rounded-2xl mb-6 border border-white/30">
            <p className="text-white text-lg font-black font-hindi uppercase tracking-widest leading-none">Automatic GPS Verified</p>
          </div>
          <p className="text-2xl text-white/90 font-hindi mb-12 leading-relaxed max-w-xs">
            {userRole === 'worker' 
              ? 'सिस्टम ने आपकी लोकेशन वेरिफाई कर ली है। आप काम पर पहुंच चुके हैं।' 
              : 'सिस्टम ने मज़दूर की लोकेशन कन्फर्म कर ली है। वह पहुंच चुका है।'}
          </p>
          <button 
            onClick={onBack}
            className="w-full bg-white text-[#4b830d] py-6 rounded-3xl text-3xl font-black font-hindi shadow-2xl active:scale-[0.96] transition-all transform hover:scale-[1.02]"
          >
            वापस जाएं
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-[#e45d1a] pt-12 pb-5 px-6 flex items-center justify-between text-white relative z-50 shadow-lg flex-shrink-0">
        <button onClick={onBack} className="p-2 bg-white/10 rounded-xl active:scale-90 transition-transform">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <div className="flex flex-col items-center">
          <h1 className="text-2xl font-black font-hindi tracking-wide uppercase">लाइव लोकेशन</h1>
          {isAutoDetecting && !hasReached && (
            <div className="text-[9px] font-black font-hindi bg-white text-orange-600 px-3 py-0.5 rounded-full flex items-center gap-1.5 mt-1 border border-white/10 shadow-sm">
              <span className="w-1.5 h-1.5 bg-orange-600 rounded-full animate-ping"></span>
              <span className="uppercase tracking-[0.2em]">GPS AUTO-VERIFYING</span>
            </div>
          )}
        </div>
        <div className="w-10"></div>
      </div>

      {/* Map View */}
      <div className="flex-1 relative overflow-hidden bg-[#e8e4db]">
        {/* Map Grid */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
           <div className="absolute inset-0 flex justify-around">
              {[1,2,3,4,5,6].map(i => <div key={i} className="w-[1px] h-full bg-black"></div>)}
           </div>
           <div className="absolute inset-0 flex flex-col justify-around">
              {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-[1px] w-full bg-black"></div>)}
           </div>
        </div>

        {/* Path Rendering */}
        <svg className="absolute inset-0 w-full h-full z-10 pointer-events-none" viewBox="0 0 375 667">
           <path d="M280,450 L280,350 L130,350 L100,100" fill="none" stroke="#e45d1a10" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
           <path 
             d="M280,450 L280,350 L130,350 L100,100" 
             fill="none" 
             stroke="#2196f3" 
             strokeWidth="8" 
             strokeLinecap="round" 
             strokeLinejoin="round" 
             strokeDasharray="600"
             strokeDashoffset={600 - (600 * (progress / 100))}
             className="transition-all duration-300"
           />
        </svg>

        {/* Work Site Pin */}
        <div className="absolute top-[80px] left-[75px] w-12 h-12 z-20 flex flex-col items-center">
          <div className="bg-black p-2.5 rounded-2xl shadow-2xl">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
             </svg>
          </div>
          <div className="bg-black/80 px-2 py-0.5 rounded-full mt-1">
             <span className="text-[7px] font-black text-white uppercase tracking-tighter">TARGET LOCATION</span>
          </div>
        </div>

        {/* Moving Marker */}
        <div 
          className="absolute z-30 flex flex-col items-center transition-all duration-300 ease-linear"
          style={{ left: markerPos.x - 24, top: markerPos.y - 24 }}
        >
          <div className="w-12 h-12 rounded-full bg-[#2196f3]/30 flex items-center justify-center animate-ping absolute -inset-0"></div>
          <div className="relative w-14 h-14 rounded-full border-4 border-white bg-[#2196f3] shadow-2xl overflow-hidden">
             <img 
               src={job?.type === 'painter' ? "https://api.dicebear.com/7.x/avataaars/svg?seed=Painter&accessories=none&top=shortHair&hairColor=black&facialHair=none&clothing=overall&clothingColor=3b82f6" : "https://api.dicebear.com/7.x/avataaars/svg?seed=Mason&accessories=none&top=shortHair&hairColor=black&facialHair=none&clothing=shirtVNeck&clothingColor=f59e0b"} 
               alt="Worker" 
               className="w-full h-full object-cover scale-110" 
             />
          </div>
          <div className="bg-black px-3 py-1 rounded-xl shadow-xl mt-2 whitespace-nowrap border border-white/10">
             <span className="text-[8px] font-black text-white font-hindi uppercase flex items-center gap-1 leading-none">
                {workerName?.split(' ')[0]} रास्ते में है
             </span>
          </div>
        </div>
      </div>

      {/* UI Dashboard */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-md bg-white rounded-[40px] p-6 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] space-y-5 border border-gray-100 z-50">
        <div className="flex justify-between items-center">
          <div className="flex gap-4 items-center">
            <div className="w-16 h-16 rounded-3xl bg-orange-50 overflow-hidden shadow-inner border border-gray-100 flex-shrink-0">
              <img 
                src={job?.type === 'painter' ? "https://api.dicebear.com/7.x/avataaars/svg?seed=Painter&accessories=none&top=shortHair&hairColor=black&facialHair=none&clothing=overall&clothingColor=3b82f6" : "https://api.dicebear.com/7.x/avataaars/svg?seed=Mason&accessories=none&top=shortHair&hairColor=black&facialHair=none&clothing=shirtVNeck&clothingColor=f59e0b"} 
                alt="Worker" 
                className="w-full h-full object-cover" 
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-black text-gray-900 font-hindi leading-tight truncate">{workerName}</h2>
              <p className="text-sm font-black text-[#e45d1a] uppercase tracking-tighter">{job?.role || 'मजदूर'} • {job?.pay || '₹700'}</p>
            </div>
          </div>
          <a href="tel:919876543210" className="w-14 h-14 bg-green-500 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-transform">
             <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 0 0-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-3.7-.35-3.57-.55-3.57-1.78 0-.55-.45-1-1-1H3.5c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.5c0-.55-.45-1-1-1z"/></svg>
          </a>
        </div>

        {/* Stats */}
        <div className="bg-[#fdf8f2] rounded-3xl p-5 flex items-center justify-between border border-orange-50 relative overflow-hidden">
           <div className="flex flex-col">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">DISTANCE</span>
              <span className="text-2xl font-black text-gray-900 leading-none">{distanceLeft.toFixed(1)} <span className="text-sm font-hindi">किमी</span></span>
           </div>
           <div className="h-10 w-[2px] bg-orange-100 rounded-full"></div>
           <div className="flex flex-col items-end text-right">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">ARRIVAL ETA</span>
              <span className="text-2xl font-black text-[#4b830d] leading-none">{eta} <span className="text-sm font-hindi">मिनट</span></span>
           </div>
        </div>

        {/* Logic-driven Auto-Button */}
        {userRole === 'worker' ? (
          <button 
            onClick={isSharing ? undefined : handleStartTrip}
            className={`w-full ${isSharing ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-[#e45d1a] text-white'} py-6 rounded-3xl text-2xl font-black font-hindi shadow-2xl active:scale-[0.96] transition-all relative overflow-hidden group`}
          >
             {isSharing ? (
               <div className="flex items-center justify-center gap-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  ट्रैकिंग चालू है (ऑटो-वेरिफाई होगा)
               </div>
             ) : 'काम के लिए निकलें'}
          </button>
        ) : (
          <button 
            onClick={onBack}
            className="w-full bg-black text-white py-6 rounded-3xl text-2xl font-black font-hindi shadow-2xl active:scale-[0.96] transition-all"
          >
            वापस जाएं
          </button>
        )}
      </div>

      {/* Navigation Overlay */}
      {isSharing && !hasReached && (
         <div className="absolute top-32 left-1/2 -translate-x-1/2 w-[85%] bg-white/95 backdrop-blur-md rounded-3xl p-5 z-40 shadow-2xl border-2 border-orange-50 flex items-center gap-5 animate-in slide-in-from-top duration-700">
            <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-lg">
               <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
            </div>
            <div className="flex-1">
               <p className="text-[10px] font-black text-gray-400 uppercase leading-none mb-1 tracking-widest">NEXT NAVIGATION</p>
               <p className="text-xl font-bold text-gray-800 font-hindi leading-tight">सीधे चलें, 200 मी. बाद बाएं</p>
            </div>
         </div>
      )}
    </div>
  );
};

export default LocationTracking;
