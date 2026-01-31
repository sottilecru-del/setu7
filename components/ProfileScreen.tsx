
import React, { useState, useRef } from 'react';
import { UserProfile } from '../App';

interface ProfileScreenProps {
  user: UserProfile | null;
  onUpdateUser: (user: UserProfile) => void;
  onLogout: () => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onUpdateUser, onLogout }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(user?.name || '');
  const [editedRoles, setEditedRoles] = useState<string[]>(user?.roles || []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  const handleSave = () => {
    onUpdateUser({
      ...user,
      name: editedName,
      roles: editedRoles
    });
    setIsEditing(false);
  };

  const handlePhotoClick = () => {
    if (isEditing) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({
          ...user,
          photo: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleRole = (role: string) => {
    if (editedRoles.includes(role)) {
      setEditedRoles(editedRoles.filter(r => r !== role));
    } else {
      setEditedRoles([...editedRoles, role]);
    }
  };

  const availableRoles = ['मज़दूर', 'मिस्त्री', 'प्लंबर', 'पेंटर', 'इलेक्ट्रीशियन'];

  return (
    <div className="flex-1 flex flex-col bg-[#fdf8f2] h-full overflow-hidden">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
      />

      {/* Profile Header - Increased pb-32 for more space */}
      <div className="bg-[#e45d1a] pt-14 pb-32 px-6 flex items-center justify-between text-white relative flex-shrink-0 z-0">
        <button onClick={() => window.history.back()} className="w-11 h-11 bg-white/20 rounded-2xl flex items-center justify-center active:scale-90 transition-transform">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="text-3xl font-black font-hindi uppercase tracking-wide">प्रोफाइल</h1>
        <button 
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className="bg-white/25 px-6 py-2.5 rounded-2xl text-base font-bold font-hindi active:scale-95 transition-transform backdrop-blur-md border border-white/10"
        >
          {isEditing ? 'सेव' : 'बदलें'}
        </button>
      </div>

      {/* Main Content Area - Overlapping with z-10 */}
      <div className="flex-1 -mt-20 bg-[#fdf8f2] rounded-t-[48px] px-6 pb-32 overflow-y-auto touch-pan-y relative z-10 shadow-[0_-15px_40px_rgba(0,0,0,0.06)]">
        
        {/* Profile Identity - Refined -mt to avoid overlap with header text */}
        <div className="flex flex-col items-center -mt-16 mb-8">
          <div 
            className={`relative w-34 h-34 rounded-full border-[6px] border-white shadow-2xl overflow-hidden cursor-pointer bg-white transition-all duration-300 ${isEditing ? 'scale-110 ring-8 ring-orange-100' : ''}`}
            onClick={handlePhotoClick}
            style={{ width: '136px', height: '136px' }}
          >
            <img 
              src={user.photo} 
              alt="Profile" 
              className="w-full h-full object-cover" 
            />
            {isEditing && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
              </div>
            )}
          </div>
          
          <div className="mt-5 text-center w-full">
            {isEditing ? (
              <input 
                type="text" 
                value={editedName} 
                onChange={(e) => setEditedName(e.target.value)}
                className="w-full text-4xl font-black text-gray-900 font-hindi border-b-2 border-orange-500 bg-transparent text-center focus:outline-none py-1"
                placeholder="नाम"
                autoFocus
              />
            ) : (
              <div className="flex flex-col items-center gap-2">
                <h2 className="text-4xl font-black text-[#1a202c] tracking-tight">{user.name}</h2>
                <span className="bg-[#4b830d] text-white text-[13px] font-black px-4 py-1 rounded-full leading-none shadow-sm uppercase tracking-wider">{user.level}</span>
              </div>
            )}
            
            <p className="text-2xl font-black text-[#e45d1a] font-hindi mt-2">{user.roles.join(', ')}</p>
            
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

        {/* Roles Editing for Worker */}
        {isEditing && (
          <div className="bg-white rounded-[32px] p-6 mb-8 shadow-sm border border-gray-100 animate-in fade-in zoom-in duration-300">
            <h4 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4 text-center">MY SKILLS</h4>
            <div className="flex flex-wrap justify-center gap-2.5">
              {availableRoles.map(role => (
                <button
                  key={role}
                  onClick={() => toggleRole(role)}
                  className={`px-5 py-2.5 rounded-2xl border-2 font-black font-hindi text-base transition-all ${editedRoles.includes(role) ? 'bg-[#e45d1a] text-white border-[#e45d1a] shadow-lg scale-105' : 'bg-white text-gray-300 border-gray-100'}`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-[40px] p-7 flex flex-col items-center justify-center shadow-sm border border-gray-50 text-center">
             <span className="text-[12px] font-black text-gray-400 uppercase tracking-widest mb-2">EARNINGS</span>
             <span className="text-4xl font-black text-[#1a202c] leading-none">₹{(user.earnings || 0).toLocaleString()}</span>
          </div>
          <div className="bg-white rounded-[40px] p-7 flex flex-col items-center justify-center shadow-sm border border-gray-50 text-center">
             <span className="text-[12px] font-black text-gray-400 uppercase tracking-widest mb-2">TOTAL WORK</span>
             <span className="text-4xl font-black text-[#1a202c] leading-none">{user.workDays || 0} <span className="text-lg font-hindi">दिन</span></span>
          </div>
        </div>

        {/* Withdrawal Button */}
        <button className="w-full bg-[#4b830d] text-white py-7 rounded-[35px] flex items-center justify-center gap-4 shadow-xl active:scale-[0.97] transition-all mb-12 group overflow-hidden relative">
          <div className="absolute inset-0 bg-white/10 opacity-0 group-active:opacity-100"></div>
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl font-black pb-1">₹</div>
          <span className="text-4xl font-black font-hindi">पैसे निकालें</span>
        </button>

        {/* History Section */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-5 px-1">
            <h3 className="text-2xl font-black text-[#1a202c] font-hindi">काम का इतिहास</h3>
            <span className="text-[#e45d1a] font-black text-[11px] uppercase tracking-[0.15em] cursor-pointer">VIEW ALL</span>
          </div>
          <div className="space-y-4">
            {user.workHistory.length > 0 ? (
              user.workHistory.map((item) => (
                <div key={item.id} className="bg-white rounded-[35px] p-6 flex items-center justify-between shadow-sm border border-gray-50 active:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                     <div className="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center text-4xl shadow-inner">👷</div>
                     <div>
                        <p className="text-2xl font-bold text-gray-900 font-hindi leading-tight">{item.role}</p>
                        <p className="text-sm font-black text-gray-400 uppercase tracking-tighter mt-1">{item.price} • {item.date}</p>
                     </div>
                  </div>
                  <div className={`px-5 py-2.5 rounded-2xl text-[11px] font-black font-hindi uppercase tracking-widest ${item.status === 'completed' ? 'bg-[#4b830d] text-white' : 'bg-[#e45d1a] text-white shadow-md'}`}>
                    {item.status === 'completed' ? 'DONE' : 'PAID'}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white/50 border-2 border-dashed border-gray-200 rounded-[40px] py-20 text-center">
                 <p className="text-gray-300 font-black font-hindi text-2xl tracking-tight">कोई इतिहास नहीं है</p>
              </div>
            )}
          </div>
        </section>

        {/* Logout Link */}
        <div className="flex justify-center pb-24">
           <button 
             onClick={onLogout}
             className="text-gray-400 font-black font-hindi text-xl uppercase tracking-[0.2em] active:text-red-500 transition-colors"
           >
             लॉगआउट करें
           </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
