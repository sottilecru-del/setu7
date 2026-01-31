
import React, { useState } from 'react';

interface JobPostScreenProps {
  onPost: (data: any) => void;
}

const JobPostScreen: React.FC<JobPostScreenProps> = ({ onPost }) => {
  const [workerType, setWorkerType] = useState('मजदूर');
  const [count, setCount] = useState(5);
  const [wage, setWage] = useState(600); // Default price 600
  const [duration, setDuration] = useState(1); // Default time 1 day

  const workerTypes = [
    { id: 'मजदूर', title: 'मजदूर', icon: '👷' },
    { id: 'मिस्त्री', title: 'मिस्त्री', icon: '🏗️' },
    { id: 'बिजली मिस्त्री', title: 'बिजली मिस्त्री', icon: '⚡' },
    { id: 'प्लंबर', title: 'प्लंबर', icon: '🔧' }
  ];

  const adjustWage = (amount: number) => {
    setWage(prev => Math.max(100, prev + amount));
  };

  const adjustDuration = (amount: number) => {
    setDuration(prev => Math.max(1, prev + amount));
  };

  return (
    <div className="flex-1 flex flex-col bg-[#fdf8f2] h-full overflow-hidden">
      {/* Header */}
      <div className="bg-[#e45d1a] pt-12 pb-5 px-6 flex items-center justify-between text-white shadow-lg flex-shrink-0 z-20">
        <button className="p-1 active:scale-90 transition-transform">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="text-2xl font-black font-hindi tracking-wide">काम पोस्ट करें</h1>
        <div className="w-8"></div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 pb-32 touch-pan-y relative z-10">
        {/* Worker Type Section */}
        <section>
          <h2 className="text-xl font-black font-hindi text-gray-800 mb-4 px-1">कामगार का प्रकार</h2>
          <div className="grid grid-cols-4 gap-3">
            {workerTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setWorkerType(type.id)}
                className={`flex flex-col items-center gap-2 transition-all p-1`}
              >
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-sm relative transition-all active:scale-90 ${
                  workerType === type.id ? 'bg-[#f59e0b] ring-4 ring-orange-100 shadow-lg' : 'bg-white border-2 border-gray-100'
                }`}>
                  {type.icon}
                  {workerType === type.id && (
                    <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1.5 border-2 border-white shadow-md animate-in zoom-in duration-200">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="5">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </div>
                  )}
                </div>
                <span className={`text-[11px] font-black font-hindi text-center leading-tight mt-1 ${
                  workerType === type.id ? 'text-[#e45d1a]' : 'text-gray-400'
                }`}>
                  {type.title}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Count Section */}
        <section className="space-y-3">
          <h2 className="text-xl font-black font-hindi text-gray-800 px-1">संख्या: {count} {workerType}</h2>
          <div className="relative group">
            <select 
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
              className="w-full bg-white border-2 border-gray-100 rounded-2xl px-6 py-4 text-xl font-black font-hindi appearance-none focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-50 transition-all shadow-sm"
            >
              {[1, 2, 3, 4, 5, 10, 15, 20].map(n => (
                <option key={n} value={n}>{n} {workerType}</option>
              ))}
            </select>
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </div>
        </section>

        {/* Wage Adjustment Stepper */}
        <section className="space-y-3">
          <h2 className="text-xl font-black font-hindi text-gray-800 px-1">मजदूरी (प्रति दिन)</h2>
          <div className="flex items-center justify-between bg-white rounded-3xl p-5 shadow-sm border-2 border-gray-100">
            <button 
              onClick={() => adjustWage(-50)}
              className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-4xl font-black text-gray-400 active:bg-gray-100 active:scale-95 transition-all shadow-inner"
            >
              -
            </button>
            <div className="text-center">
               <span className="text-4xl font-black text-gray-900 tracking-tighter">₹ {wage}</span>
               <p className="text-[10px] text-gray-400 font-black font-hindi uppercase tracking-widest mt-1">PER PERSON / DAY</p>
            </div>
            <button 
              onClick={() => adjustWage(50)}
              className="w-14 h-14 rounded-2xl bg-[#e45d1a] flex items-center justify-center text-4xl font-black text-white active:scale-95 transition-all shadow-lg"
            >
              +
            </button>
          </div>
        </section>

        {/* Duration Adjustment Stepper */}
        <section className="space-y-3">
          <h2 className="text-xl font-black font-hindi text-gray-800 px-1">अवधि (समय)</h2>
          <div className="flex items-center justify-between bg-white rounded-3xl p-5 shadow-sm border-2 border-gray-100">
            <button 
              onClick={() => adjustDuration(-1)}
              className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-4xl font-black text-gray-400 active:bg-gray-100 active:scale-95 transition-all shadow-inner"
            >
              -
            </button>
            <div className="text-center">
               <span className="text-4xl font-black text-gray-900 tracking-tighter">{duration} दिन</span>
               <p className="text-[10px] text-gray-400 font-black font-hindi uppercase tracking-widest mt-1">TOTAL DURATION</p>
            </div>
            <button 
              onClick={() => adjustDuration(1)}
              className="w-14 h-14 rounded-2xl bg-[#4b830d] flex items-center justify-center text-4xl font-black text-white active:scale-95 transition-all shadow-lg"
            >
              +
            </button>
          </div>
        </section>

        {/* Post Button */}
        <div className="pt-4">
          <button 
            onClick={() => onPost({ workerType, count, wage, duration })}
            className="w-full bg-[#e45d1a] text-white py-6 rounded-3xl text-3xl font-black font-hindi shadow-2xl active:scale-[0.96] transition-all relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-active:opacity-100 transition-opacity"></div>
            काम पोस्ट करें
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobPostScreen;
