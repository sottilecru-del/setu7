
import React, { useState, useEffect } from 'react';
import JobHeader from './components/JobHeader';
import JobCard from './components/JobCard';
import ProfileScreen from './components/ProfileScreen';
import ContractorProfileScreen from './components/ContractorProfileScreen';
import BottomNav from './components/BottomNav';
import Header from './components/Header';
import LoginForm from './components/LoginForm';
import RoleSelection from './components/RoleSelection';
import NameInputScreen from './components/NameInputScreen';
import PhotoUploadScreen from './components/PhotoUploadScreen';
import AddressInputScreen from './components/AddressInputScreen';
import LocationTracking from './components/LocationTracking';
import MyJobsScreen from './components/MyJobsScreen';
import JobAlarm from './components/JobAlarm';
import JobPostScreen from './components/JobPostScreen';
import OTPVerify from './components/OTPVerify';

type FlowStep = 'login' | 'otp-verify' | 'role-selection' | 'name-input' | 'photo-upload' | 'address-input' | 'app' | 'tracking';

export interface WorkHistoryItem {
  id: string;
  role: string;
  price: string;
  location: string;
  distance: string;
  days: string;
  status: 'completed' | 'settled' | 'ongoing' | 'reached' | 'posted' | 'accepted';
  date: string;
  workerId?: string;
  contractorId?: string;
}

export interface Job {
  id: string;
  role: string;
  pay: string;
  payType?: string;
  distance?: string;
  duration: string;
  progress: number;
  type: string;
  workersNeeded?: number;
  postedBy: string; // phone number
  status: 'open' | 'accepted' | 'completed';
  acceptedBy?: string; // phone number
}

export interface UserProfile {
  name: string;
  roles: string[];
  roleType: 'worker' | 'contractor' | 'employer';
  photo: string;
  rating: number;
  totalRatings: number;
  earnings: number;
  workDays: number;
  level: string;
  workHistory: WorkHistoryItem[];
  phone: string;
  address?: string;
  coords?: { lat: number, lng: number };
  jobsPosted?: number;
  workersHired?: number;
  totalPayment?: number;
}

// Simulated Database Service
const DB = {
  getGlobalState: () => {
    const data = localStorage.getItem('rs_global_db');
    if (!data) {
      return {
        users: {} as Record<string, UserProfile>,
        jobs: [] as Job[]
      };
    }
    return JSON.parse(data);
  },
  saveGlobalState: (state: any) => {
    localStorage.setItem('rs_global_db', JSON.stringify(state));
  },
  getUser: (phone: string): UserProfile | null => {
    const state = DB.getGlobalState();
    return state.users[phone] || null;
  },
  saveUser: (user: UserProfile) => {
    const state = DB.getGlobalState();
    state.users[user.phone] = user;
    DB.saveGlobalState(state);
  },
  getJobs: (): Job[] => {
    return DB.getGlobalState().jobs;
  },
  addJob: (job: Job) => {
    const state = DB.getGlobalState();
    state.jobs.unshift(job);
    DB.saveGlobalState(state);
  },
  updateJob: (jobId: string, updates: Partial<Job>) => {
    const state = DB.getGlobalState();
    const index = state.jobs.findIndex(j => j.id === jobId);
    if (index !== -1) {
      state.jobs[index] = { ...state.jobs[index], ...updates };
      DB.saveGlobalState(state);
    }
  }
};

const App: React.FC = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [flowStep, setFlowStep] = useState<FlowStep>(() => {
    const saved = localStorage.getItem('rs_current_user_phone');
    return saved ? 'app' : 'login';
  });
  
  const [activeTab, setActiveTab] = useState('jobs');
  const [mobileNumber, setMobileNumber] = useState('');
  const [availableJobs, setAvailableJobs] = useState<Job[]>([]);
  const [showAlarm, setShowAlarm] = useState<Job | null>(null);
  
  const [pendingRole, setPendingRole] = useState<'worker' | 'contractor' | 'employer'>('worker');
  const [pendingName, setPendingName] = useState('');
  const [pendingPhoto, setPendingPhoto] = useState('');
  
  const [user, setUser] = useState<UserProfile | null>(() => {
    const currentPhone = localStorage.getItem('rs_current_user_phone');
    if (currentPhone) {
      return DB.getUser(currentPhone);
    }
    return null;
  });

  const [activeJob, setActiveJob] = useState<Job | null>(null);

  // Sync state to "Real DB" (localStorage) whenever user object changes
  useEffect(() => {
    if (user) {
      DB.saveUser(user);
    }
  }, [user]);

  // Load jobs from "Real DB"
  const refreshJobs = () => {
    setIsSyncing(true);
    setTimeout(() => {
      const allJobs = DB.getJobs();
      if (user?.roleType === 'worker') {
        setAvailableJobs(allJobs.filter(j => j.status === 'open' || j.acceptedBy === user.phone));
      } else {
        setAvailableJobs(allJobs.filter(j => j.postedBy === user?.phone));
      }
      setIsSyncing(false);
    }, 600);
  };

  useEffect(() => {
    if (flowStep === 'app') {
      refreshJobs();
    }
  }, [flowStep, user?.phone]);

  const handleSendOTP = () => {
    if (mobileNumber.length === 10) {
      setIsSyncing(true);
      setTimeout(() => {
        const existingUser = DB.getUser(mobileNumber);
        if (existingUser) {
          setUser(existingUser);
          localStorage.setItem('rs_current_user_phone', mobileNumber);
          setFlowStep('app');
        } else {
          setFlowStep('otp-verify');
        }
        setIsSyncing(false);
      }, 800);
    } else {
      alert('कृपया एक वैध मोबाइल नंबर दर्ज करें');
    }
  };

  const handleOTPVerify = (code: string) => {
    setFlowStep('role-selection');
  };

  const handleRoleSelect = (role: string) => {
    setPendingRole(role as any);
    setFlowStep('name-input');
  };

  const handleNameSubmit = (name: string) => {
    setPendingName(name);
    if (pendingRole === 'worker') {
      finalizeUser(name, '', '', null);
    } else {
      setFlowStep('photo-upload');
    }
  };

  const handlePhotoSubmit = (photo: string) => {
    setPendingPhoto(photo);
    setFlowStep('address-input');
  };

  const handleAddressSubmit = (address: string, coords: { lat: number, lng: number } | null) => {
    finalizeUser(pendingName, pendingPhoto, address, coords);
  };

  const finalizeUser = (name: string, photo: string, address: string, coords: { lat: number, lng: number } | null) => {
    const roleMap = {
      worker: 'मज़दूर',
      contractor: 'ठेकेदार',
      employer: 'काम देने वाला'
    };
    
    const newUser: UserProfile = {
      name: name,
      roles: [roleMap[pendingRole]],
      roleType: pendingRole,
      photo: photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}&accessories=none&top=shortHair&hairColor=black&facialHair=none&clothing=shirtVNeck&clothingColor=f59e0b`,
      rating: 4.6,
      totalRatings: 120,
      earnings: pendingRole === 'worker' ? 0 : 0,
      workDays: 0,
      level: 'L1',
      workHistory: [],
      phone: mobileNumber,
      address: address || 'मौंड़ा, अमरा एडेरा',
      coords: coords || undefined,
      jobsPosted: pendingRole !== 'worker' ? 0 : undefined,
      workersHired: pendingRole !== 'worker' ? 0 : undefined,
      totalPayment: pendingRole !== 'worker' ? 0 : undefined
    };

    DB.saveUser(newUser);
    localStorage.setItem('rs_current_user_phone', mobileNumber);
    setUser(newUser);
    setFlowStep('app');
  };

  const handleLogout = () => {
    localStorage.removeItem('rs_current_user_phone');
    setUser(null);
    setMobileNumber('');
    setFlowStep('login');
    setActiveTab('jobs');
  };

  const handleAcceptJob = (job: Job) => {
    if (!user) return;
    setIsSyncing(true);
    
    setTimeout(() => {
      DB.updateJob(job.id, { 
        status: 'accepted', 
        acceptedBy: user.phone 
      });

      const historyItem: WorkHistoryItem = {
        id: job.id,
        role: job.role.replace(' चाहिए', ''),
        price: job.pay.split(' ')[0],
        location: 'नजदीकी',
        distance: job.distance || '0 किमी',
        days: job.duration,
        status: 'ongoing',
        date: new Date().toLocaleDateString('hi-IN'),
        contractorId: job.postedBy
      };

      setUser({ ...user, workHistory: [historyItem, ...user.workHistory] });
      setActiveJob(job);
      setFlowStep('tracking');
      setIsSyncing(false);
    }, 800);
  };

  const handlePostJob = (jobData: any) => {
    if (!user) return;
    setIsSyncing(true);

    setTimeout(() => {
      const newJob: Job = {
        id: Date.now().toString(),
        role: jobData.workerType + ' चाहिए',
        pay: '₹' + jobData.wage + ' / दिन',
        duration: jobData.duration + ' दिन',
        progress: 0,
        type: jobData.workerType === 'मजदूर' ? 'mason' : jobData.workerType === 'प्लंबर' ? 'plumber' : 'painter',
        postedBy: user.phone,
        status: 'open'
      };

      DB.addJob(newJob);

      const historyItem: WorkHistoryItem = {
        id: newJob.id,
        role: newJob.role,
        price: newJob.pay,
        location: user.address || 'मौंड़ा',
        distance: 'Local',
        days: newJob.duration,
        status: 'posted',
        date: new Date().toLocaleDateString('hi-IN')
      };
      
      setUser({
        ...user,
        jobsPosted: (user.jobsPosted || 0) + 1,
        workHistory: [historyItem, ...user.workHistory]
      });
      
      setActiveTab('my-jobs');
      setIsSyncing(false);
      refreshJobs();
    }, 1000);
  };

  const handleJobReached = (jobId: string) => {
    if (!user) return;
    const updatedHistory = user.workHistory.map(item => 
      item.id === jobId ? { ...item, status: 'reached' as const } : item
    );
    setUser({ ...user, workHistory: updatedHistory });
  };

  return (
    <div className="fixed inset-0 w-full h-full bg-[#fdf8f2] flex flex-col overflow-hidden select-none">
      {/* Global Sync Indicator - Removed visual element per request */}
      
      <div className="flex-1 flex flex-col h-full relative overflow-hidden max-w-lg mx-auto w-full bg-[#fdf8f2]">
        {showAlarm && (
          <JobAlarm 
            job={showAlarm} 
            onAccept={handleAcceptJob} 
            onDecline={() => setShowAlarm(null)} 
          />
        )}

        {flowStep === 'login' ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 overflow-hidden animate-in fade-in duration-500">
            <Header />
            <div className="w-full mt-10">
              <LoginForm 
                value={mobileNumber} 
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                onSubmit={handleSendOTP}
              />
            </div>
          </div>
        ) : flowStep === 'otp-verify' ? (
          <OTPVerify phone={mobileNumber} onVerify={handleOTPVerify} onBack={() => setFlowStep('login')} />
        ) : flowStep === 'role-selection' ? (
          <RoleSelection onSelect={handleRoleSelect} onBack={() => setFlowStep('login')} />
        ) : flowStep === 'name-input' ? (
          <NameInputScreen onSubmit={handleNameSubmit} onBack={() => setFlowStep('role-selection')} />
        ) : flowStep === 'photo-upload' ? (
          <PhotoUploadScreen onUpload={handlePhotoSubmit} onBack={() => setFlowStep('name-input')} />
        ) : flowStep === 'address-input' ? (
          <AddressInputScreen onAddressSubmit={handleAddressSubmit} onBack={() => setFlowStep('photo-upload')} />
        ) : flowStep === 'tracking' ? (
          <LocationTracking 
            onBack={() => setFlowStep('app')} 
            job={activeJob} 
            workerName={user?.roleType === 'worker' ? user?.name : "शिव कुमार (Worker)"} 
            userRole={user?.roleType || 'worker'}
            onReached={() => handleJobReached(activeJob?.id || '')}
          />
        ) : (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="flex-1 relative overflow-hidden">
              {activeTab === 'jobs' ? (
                user?.roleType === 'worker' ? (
                  <div className="flex flex-col h-full overflow-hidden">
                    <JobHeader title="नजदिकी काम" />
                    <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8 pb-32 touch-pan-y relative z-10">
                      {availableJobs.filter(j => j.status === 'open').length > 0 ? (
                        availableJobs.filter(j => j.status === 'open').map(job => (
                          <JobCard key={job.id} job={job} onAccept={() => handleAcceptJob(job)} onReject={() => {}} />
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-300 font-hindi">
                          <p className="text-xl font-black">अभी और काम नहीं है</p>
                          <p className="text-sm font-hindi mt-2 text-center opacity-50 px-10">जैसे ही कोई ठेकेदार काम पोस्ट करेगा, आपको यहाँ दिखाई देगा।</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <JobPostScreen onPost={handlePostJob} />
                )
              ) : activeTab === 'my-jobs' ? (
                <MyJobsScreen 
                  userRole={user?.roleType || 'worker'} 
                  history={user?.workHistory || []} 
                  onJobClick={(job) => { 
                    const fullJob = DB.getJobs().find(j => j.id === job.id);
                    if (fullJob) {
                      setActiveJob(fullJob); 
                      setFlowStep('tracking'); 
                    }
                  }} 
                />
              ) : activeTab === 'profile' ? (
                user?.roleType === 'worker' ? (
                  <ProfileScreen user={user} onUpdateUser={setUser} onLogout={handleLogout} />
                ) : (
                  <ContractorProfileScreen 
                    user={user} 
                    onUpdateUser={setUser} 
                    onLogout={handleLogout} 
                    onPostNewJob={() => setActiveTab('jobs')} 
                    onTrackWorker={() => { 
                      const myJobs = DB.getJobs().filter(j => j.postedBy === user.phone && j.status === 'accepted');
                      if (myJobs.length > 0) {
                        setActiveJob(myJobs[0]); 
                        setFlowStep('tracking'); 
                      } else {
                        alert('अभी कोई वर्कर रास्ते में नहीं है।');
                      }
                    }} 
                  />
                )
              ) : null}
            </div>
            <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
