
import React, { useState, useRef } from 'react';
import { UserProfile } from '../App';

interface ContractorProfileScreenProps {
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
  onLogout: () => void;
  onPostNewJob: () => void;
  onTrackWorker?: () => void;
}

const ContractorProfileScreen: React.FC<ContractorProfileScreenProps> = ({ user, onUpdateUser, onLogout, onPostNewJob, onTrackWorker }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    onUpdateUser({ ...user, name });
    setIsEditing(false);
  };

  const ongoingJobs = user.workHistory.filter(h => h.status === 'ongoing' || h.status === 'reached');

  return (
    <div className="flex-1 flex flex-col bg-[#fdf8f2] h-full overflow-hidden">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onloadend = () => onUpdateUser({ ...user, photo: reader.result as string });
            reader.readAsDataURL(file);
          }
        }} 
      />

      {/* Profile Header - pb-32 for better spacing */}
      <div className="bg-[#e45d1a] pt-14 pb-32 px-6 flex items-center justify-between text-white relative flex-shrink-0 z-0">
        <button onClick={() => window.history.back()} className="w-11 h-11 bg-white/20 rounded-2xl flex items-center justify-center active:scale-90 transition-transform">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="text-3xl font-black font-hindi uppercase tracking-wide">प्रोफाइल</h1>
        <button 
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className="bg-white/25 px-6 py-2.5 rounded-2xl text-base font-bold font-hindi active:scale-95 border border-white/10 backdrop-blur-md"
        >
          {isEditing ? 'सेव' : 'बदलें'}
        </button>
      </div>

      {/* Profile Overlap Container */}
      <div className="flex-1 -mt-20 bg-[#fdf8f2] rounded-t-[48px] px-6 pb-32 overflow-y-auto touch-pan-y relative z-10 shadow-[0_-15px_40px_rgba(0,0,0,0.06)]">
        
        {/* Profile Identity */}
        <div className="flex flex-col items-center -mt-16 mb-8">
          <div 
            className="relative w-34 h-34 rounded-full border-[6px] border-white shadow-2xl overflow-hidden cursor-pointer bg-white"
            style={{ width: '136px', height: '136px' }}
            onClick={() => isEditing && fileInputRef.current?.click()}
          >
            <img 
              src={user.photo} 
              alt="Profile" 
              className="w-full h-full object-cover" 
            />
          </div>
          
          <div className="mt-5 text-center">
            {isEditing ? (
              <input 
                value={name} 
                onChange={e => setName(e.target.value)}
                className="text-4xl font-black text-gray-900 font-hindi border-b-2 border-orange-500 bg-transparent text-center focus:outline-none py-1"
              />
            ) : (
              <h2 className="text-4xl font-black text-[#1a202c] tracking-tight">{user.name}</h2>
            )}
            <p className="text-2xl font-black text-[#e45d1a] font-hindi mt-2">ठेकेदार</p>
            
            <div className="flex items-center justify-center gap-3 mt-3">
              <span className="flex items-center gap-1.5 font-black text-gray-700 text-lg">
                <span className="text-orange-500 text-2xl">★</span> {user.rating} ({user.totalRatings})
              </span>
              <div className="w-2 h-2 bg-gray-200 rounded-full"></div>
              <span className="text-gray-400 font-hindi font-bold text-lg flex items-center gap-1.5">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#e45d1a"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
                {user.address || 'मौंड़ा, अमरा एडेरा'}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="bg-white rounded-[40px] p-5 flex flex-col items-center justify-center shadow-sm border border-gray-50 text-center h-32">
             <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">POSTED</span>
             <span className="text-4xl font-black text-[#1a202c] leading-none">{user.jobsPosted}</span>
          </div>
          <div className="bg-white rounded-[40px] p-5 flex flex-col items-center justify-center shadow-sm border border-gray-50 text-center h-32">
             <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">HIRED</span>
             <span className="text-4xl font-black text-[#1a202c] leading-none">{user.workersHired}</span>
          </div>
          <div className="bg-white rounded-[40px] p-5 flex flex-col items-center justify-center shadow-sm border border-gray-50 text-center h-32">
             <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">SPENT</span>
             <span className="text-[14px] font-black text-[#4b830d] mt-1 leading-none font-hindi tracking-tight">₹{(user.totalPayment || 0).toLocaleString()}</span>
          </div>
        </div>

        {/* Action Button */}
        <button 
          onClick={onPostNewJob}
          className="w-full bg-[#e45d1a] text-white py-7 rounded-[40px] flex items-center justify-center gap-4 shadow-2xl active:scale-[0.97] transition-all mb-12 overflow-hidden relative group"
        >
          <div className="absolute inset-0 bg-white/10 opacity-0 group-active:opacity-100 transition-opacity"></div>
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-4xl font-bold pb-1.5 transition-transform">+</div>
          <span className="text-4xl font-black font-hindi">नया काम पोस्ट करें</span>
        </button>

        {/* Active Jobs Section */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-5 px-1">
            <h3 className="text-2xl font-black text-[#1a202c] font-hindi">एकटिव काम</h3>
            <span className="text-[#e45d1a] font-black text-[11px] uppercase tracking-[0.15em] cursor-pointer">MANAGE</span>
          </div>
          <div className="space-y-4">
            {ongoingJobs.length > 0 ? (
              ongoingJobs.map((job, i) => (
                <div key={i} onClick={onTrackWorker} className="bg-white rounded-[35px] p-6 flex items-center justify-between shadow-sm border border-gray-50 active:bg-gray-50 transition-colors cursor-pointer group">
                   <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center text-4xl shadow-inner group-active:scale-95 transition-transform">👷</div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900 font-hindi leading-tight">{job.role}</p>
                        <p className="text-sm font-black text-gray-400 uppercase tracking-tighter mt-1">{job.price} • {job.distance}</p>
                      </div>
                   </div>
                   <div className="bg-[#e45d1a] text-white px-6 py-3 rounded-2xl font-black font-hindi text-sm shadow-lg flex items-center gap-2 active:scale-95 transition-transform">
                     <span className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></span>
                     ट्रैक
                   </div>
                </div>
              ))
            ) : (
              <div className="bg-white border-2 border-dashed border-gray-200 rounded-[40px] py-20 text-center opacity-70">
                 <p className="text-gray-300 font-black font-hindi text-2xl tracking-tight">अभी कोई काम नहीं है</p>
              </div>
            )}
          </div>
        </section>

        {/* Logout */}
        <div className="flex justify-center pb-20">
           <button onClick={onLogout} className="text-gray-400 font-black font-hindi text-xl uppercase tracking-[0.2em] active:text-red-500 transition-colors">लॉगआउट करें</button>
        </div>
      </div>
    </div>
  );
};

export default ContractorProfileScreen;
