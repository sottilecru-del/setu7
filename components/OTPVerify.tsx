
import React, { useState, useEffect, useRef } from 'react';

interface OTPVerifyProps {
  phone: string;
  onVerify: (code: string) => void;
  onBack: () => void;
}

const OTPVerify: React.FC<OTPVerifyProps> = ({ phone, onVerify, onBack }) => {
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(''));
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [timer, setTimer] = useState(30);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Function to generate random 6 digit OTP
  const createNewOtp = () => {
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    return newOtp;
  };

  useEffect(() => {
    // Generate initial OTP
    createNewOtp();

    // Show mock SMS notification quickly
    const notifyTimeout = setTimeout(() => {
      setShowNotification(true);
    }, 800);

    if (timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => {
        clearInterval(interval);
        clearTimeout(notifyTimeout);
      };
    }
    return () => clearTimeout(notifyTimeout);
  }, [timer]);

  const handleChange = (element: HTMLInputElement, index: number) => {
    const value = element.value.replace(/\D/g, '');
    if (value === '' && element.value !== '') return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError(null);

    // Move focus to next input
    if (newOtp[index] !== '' && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const code = otp.join('');
    if (code.length === 6) {
      if (code === generatedOtp) {
        setIsVerifying(true);
        setError(null);
        setTimeout(() => {
          onVerify(code);
        }, 1200);
      } else {
        setError("गलत OTP! कृपया सही कोड दर्ज करें।");
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setOtp(new Array(6).fill(''));
        inputsRef.current[0]?.focus();
      }
    }
  };

  const handleResend = () => {
    if (timer === 0) {
      setTimer(30);
      setOtp(new Array(6).fill(''));
      setError(null);
      setShowNotification(false);
      const newCode = createNewOtp();
      setTimeout(() => setShowNotification(true), 500);
      inputsRef.current[0]?.focus();
    }
  };

  const fillFromNotification = () => {
    const digits = generatedOtp.split('');
    setOtp(digits);
    setShowNotification(false);
    setError(null);
    
    setIsVerifying(true);
    setTimeout(() => {
      onVerify(generatedOtp);
    }, 800);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#4b830d] relative overflow-hidden">
      {/* Mock SMS Notification - Elegant white popup on green background */}
      {showNotification && (
        <div 
          className="absolute top-4 left-4 right-4 bg-white rounded-[32px] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.25)] z-[300] border border-white flex items-center gap-4 animate-in slide-in-from-top-10 duration-500 cursor-pointer active:scale-95 transition-transform"
          onClick={fillFromNotification}
        >
          <div className="w-14 h-14 bg-gradient-to-br from-[#4b830d] to-[#6da32d] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-green-100">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Messages</span>
              <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
              <span className="text-[10px] font-bold text-[#4b830d]">NOW</span>
            </div>
            <p className="text-base font-bold text-gray-800 leading-tight">
              RozgaarSetu: आपका कोड <span className="text-[#4b830d] font-black tracking-wider text-lg">{generatedOtp}</span> है।
            </p>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-[10px] font-black text-[#4b830d] bg-green-50 px-3 py-1.5 rounded-full border border-green-100 shadow-sm">FILL</div>
          </div>
        </div>
      )}

      {/* Header - Blends with the green theme */}
      <div className="bg-[#41740b] pt-12 pb-5 px-6 flex items-center justify-between text-white shadow-xl flex-shrink-0 z-20">
        <button onClick={onBack} className="p-2 bg-white/10 rounded-xl active:scale-90 transition-all">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 className="text-2xl font-black font-hindi">OTP वेरिफिकेशन</h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 relative z-10">
        <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mb-8 shadow-inner border border-white/30">
           <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l2.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
           </svg>
        </div>

        <div className="text-center space-y-2 mb-10">
          <h2 className="text-3xl font-black text-white font-hindi">OTP दर्ज करें</h2>
          <p className="text-white/80 font-hindi text-lg">
            हमने <span className="text-white font-black tracking-tight">+91 {phone}</span> पर कोड भेजा है
          </p>
        </div>

        {/* OTP Input Boxes */}
        <div className={`flex gap-2 justify-between w-full max-w-sm mb-4 ${shake ? 'animate-bounce' : ''}`}>
          {otp.map((data, index) => (
            <input
              key={index}
              type="text"
              inputMode="numeric"
              maxLength={1}
              ref={el => { inputsRef.current[index] = el; }}
              value={data}
              onChange={e => handleChange(e.target, index)}
              onKeyDown={e => handleKeyDown(e, index)}
              className={`w-12 h-16 bg-white border-2 rounded-2xl text-2xl font-black text-center shadow-lg focus:ring-8 outline-none transition-all ${
                error 
                  ? 'border-red-400 text-red-600 focus:ring-red-100' 
                  : 'border-white text-[#4b830d] focus:border-white focus:ring-white/20'
              }`}
            />
          ))}
        </div>

        {/* Error Message */}
        <div className="h-6 mb-4">
          {error && (
            <p className="text-red-200 font-black font-hindi text-center animate-in fade-in duration-300 drop-shadow-md">
              {error}
            </p>
          )}
        </div>

        {/* Verification Status or Button */}
        <div className="w-full max-w-sm space-y-6">
          <button 
            onClick={handleVerify}
            disabled={otp.join('').length < 6 || isVerifying}
            className={`w-full py-5 rounded-[28px] text-3xl font-black font-hindi shadow-2xl transition-all flex items-center justify-center gap-3 active:scale-95 ${
              otp.join('').length === 6 && !isVerifying ? 'bg-[#e45d1a] text-white' : 'bg-white/20 text-white/40 border border-white/10'
            }`}
          >
            {isVerifying ? (
               <>
                 <div className="w-7 h-7 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                 जाँच रहे हैं...
               </>
            ) : 'वेरिफाई करें'}
          </button>

          <div className="text-center">
            {timer > 0 ? (
              <p className="text-white/60 font-hindi text-lg">
                कोड नहीं मिला? <span className="text-white font-black">{timer} सेकंड</span> में दोबारा भेजें
              </p>
            ) : (
              <button 
                onClick={handleResend}
                className="text-white font-black font-hindi text-xl active:scale-95 transition-transform"
              >
                दोबारा OTP भेजें
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPVerify;
