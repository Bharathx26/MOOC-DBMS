import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, type Student } from '@/stores/useStore';
import { toast } from 'sonner';

const StudentRegister = () => {
  const navigate = useNavigate();
  const { courses, students, registerStudent } = useStore();
  const [step, setStep] = useState(1);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Form fields
  const [fname, setFname] = useState('');
  const [lname, setLname] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [nationality, setNationality] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [sid, setSid] = useState('');
  const [email, setEmail] = useState('');
  const [qual, setQual] = useState('');
  const [major, setMajor] = useState('');
  const [emerg, setEmerg] = useState('');

  const sidAvailable = sid.trim() && /^[A-Za-z0-9-]+$/.test(sid.trim()) && !students.find(s => s.id.toLowerCase() === sid.trim().toLowerCase());

  const nextStep = () => {
    if (step === 1) {
      if (!fname || !lname) return toast.error('First and last name are required');
      if (!dob) return toast.error('Date of birth is required');
      if (!gender) return toast.error('Please select your gender');
      if (!phone) return toast.error('Phone number is required');
      setStep(2);
    } else if (step === 2) {
      if (!sid.trim() || !/^[A-Za-z0-9-]+$/.test(sid.trim())) return toast.error('Please enter a valid Student ID');
      if (students.find(s => s.id.toLowerCase() === sid.trim().toLowerCase())) return toast.error('Student ID already taken');
      if (!email || !email.includes('@')) return toast.error('A valid email is required');
      if (students.find(s => s.email === email)) return toast.error('Email already registered');
      if (!qual) return toast.error('Select your qualification');
      if (!major) return toast.error('Field of study is required');
      if (selectedCourses.length === 0) return toast.error('Select at least one course');
      setStep(3);
    }
  };

  const handleSubmit = () => {
    if (!termsAccepted) return toast.error('Please accept the terms');
    const birthYear = new Date(dob).getFullYear();
    const age = new Date().getFullYear() - birthYear;
    const newStudent: Student = {
      id: sid.trim(), fname: fname.trim(), lname: lname.trim(), age, gender, dob,
      nationality: nationality.trim() || 'Not specified', qual, major: major.trim(),
      email: email.trim(), phone: phone.trim(), emerg: emerg.trim(),
      address: address.trim(), city: city.trim(), state: state.trim(), status: 'Active',
    };
    registerStudent(newStudent, selectedCourses);
    toast.success(`Registered! Your ID: ${newStudent.id} 🎉`);
    navigate('/student-dashboard');
  };

  const toggleCourse = (id: string) => {
    setSelectedCourses(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const inputCls = "w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-text3 transition";

  return (
    <div className="flex min-h-screen">
      {/* Left */}
      <div className="flex-1 hidden md:flex flex-col items-center justify-center p-10"
        style={{ background: `radial-gradient(ellipse at 30% 50%, rgba(59,130,246,0.1) 0%, transparent 60%), hsl(var(--background))` }}>
        <div className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 rounded-xl gradient-bg-primary flex items-center justify-center text-xl font-extrabold text-primary-foreground font-display">M</div>
          <span className="text-xl font-bold">MOOC <span className="text-primary">DBMS</span></span>
        </div>
        <div className="text-center max-w-[380px]">
          <h2 className="font-display text-4xl font-extrabold leading-tight mb-4">Start your learning journey today</h2>
          <p className="text-[15px] text-text2 leading-relaxed">Join thousands of students across Computer Science, Data Science, Engineering, and more.</p>
        </div>
      </div>

      {/* Right */}
      <div className="w-full md:w-[520px] flex-shrink-0 bg-card border-l border-border px-11 py-9 overflow-y-auto max-h-screen">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold mb-6">🎓 Student Registration</div>
        <h2 className="font-display text-[28px] font-bold mb-1.5">Create Account</h2>
        <p className="text-sm text-text2 mb-4">Fill in your details to register as a student</p>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-7">
          {[1, 2, 3].map(s => (
            <div key={s} className={`h-2 rounded transition-all ${s < step ? 'w-2 bg-success' : s === step ? 'w-6 bg-primary shadow-[0_0_0_3px_rgba(59,130,246,0.2)]' : 'w-2 bg-border'}`} />
          ))}
          <span className="text-xs text-text3 ml-1">Step {step} of 3</span>
        </div>

        {/* Step 1: Personal Info */}
        {step === 1 && (
          <div className="space-y-3.5 animate-fade-in">
            <div className="text-xs font-bold uppercase tracking-wider text-text3 pb-1.5 border-b border-border flex items-center gap-2">👤 Personal Information</div>
            <div className="grid grid-cols-2 gap-3.5">
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">First Name *</label><input className={inputCls} value={fname} onChange={e => setFname(e.target.value)} placeholder="e.g. Ravi" /></div>
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Last Name *</label><input className={inputCls} value={lname} onChange={e => setLname(e.target.value)} placeholder="e.g. Kumar" /></div>
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Date of Birth *</label><input className={inputCls} type="date" value={dob} onChange={e => setDob(e.target.value)} /></div>
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Gender *</label>
                <select className={inputCls} value={gender} onChange={e => setGender(e.target.value)}>
                  <option value="">Select</option><option>Male</option><option>Female</option><option>Non-binary</option><option>Prefer not to say</option>
                </select>
              </div>
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Nationality</label><input className={inputCls} value={nationality} onChange={e => setNationality(e.target.value)} placeholder="e.g. Indian" /></div>
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Phone * (for login)</label><input className={inputCls} value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" /></div>
            </div>
            <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Address</label><input className={inputCls} value={address} onChange={e => setAddress(e.target.value)} placeholder="Street address" /></div>
            <div className="grid grid-cols-2 gap-3.5">
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">City</label><input className={inputCls} value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Chennai" /></div>
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">State</label><input className={inputCls} value={state} onChange={e => setState(e.target.value)} placeholder="e.g. Tamil Nadu" /></div>
            </div>
            <button onClick={nextStep} className="w-full py-3.5 rounded-lg gradient-bg-primary text-primary-foreground font-semibold text-[15px] mt-3 hover:opacity-90 transition">Continue →</button>
          </div>
        )}

        {/* Step 2: Academic */}
        {step === 2 && (
          <div className="space-y-3.5 animate-fade-in">
            <div className="text-xs font-bold uppercase tracking-wider text-text3 pb-1.5 border-b border-border flex items-center gap-2">🆔 Student ID</div>
            <div>
              <label className="block text-[13px] font-medium text-text2 mb-1.5">Choose a Student ID *</label>
              <input className={inputCls} value={sid} onChange={e => setSid(e.target.value)} placeholder="e.g. RAVI2025" />
              <div className={`text-xs mt-1 ${sid.trim() ? (sidAvailable ? 'text-success' : 'text-destructive') : 'text-text3'}`}>
                {!sid.trim() ? 'Must be unique. Letters, numbers, hyphens only.' : sidAvailable ? '✓ Available!' : '✗ Taken or invalid'}
              </div>
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-text3 pb-1.5 border-b border-border flex items-center gap-2 mt-4">🎓 Academic Information</div>
            <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Email *</label><input className={inputCls} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" /></div>
            <div className="grid grid-cols-2 gap-3.5">
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Qualification *</label>
                <select className={inputCls} value={qual} onChange={e => setQual(e.target.value)}>
                  <option value="">Select</option><option>Diploma</option><option>Bachelor's</option><option>Master's</option><option>PhD</option>
                </select>
              </div>
              <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Major *</label><input className={inputCls} value={major} onChange={e => setMajor(e.target.value)} placeholder="e.g. Computer Science" /></div>
            </div>
            <div><label className="block text-[13px] font-medium text-text2 mb-1.5">Emergency Contact</label><input className={inputCls} value={emerg} onChange={e => setEmerg(e.target.value)} placeholder="+91 98765 00001" /></div>

            <div className="text-xs font-bold uppercase tracking-wider text-text3 pb-1.5 border-b border-border flex items-center gap-2 mt-4">📚 Course Selection</div>
            <label className="block text-[13px] font-medium text-text2 mb-2">Select Courses *</label>
            <div className="bg-surface2 border border-border rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 cursor-pointer select-none" onClick={() => setDropdownOpen(!dropdownOpen)}>
                <span className={`text-sm ${selectedCourses.length ? 'text-foreground' : 'text-text3'}`}>
                  {selectedCourses.length ? `${selectedCourses.length} course${selectedCourses.length > 1 ? 's' : ''} selected` : 'Click to select...'}
                </span>
                <span className={`text-xs transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}>▼</span>
              </div>
              {dropdownOpen && (
                <div className="border-t border-border max-h-[280px] overflow-y-auto">
                  {courses.filter(c => c.status !== 'Inactive').map(c => (
                    <div key={c.id} className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-surface3 border-b border-border/40 last:border-none" onClick={() => toggleCourse(c.id)}>
                      <input type="checkbox" checked={selectedCourses.includes(c.id)} readOnly className="accent-primary w-4 h-4" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-medium">{c.name}</div>
                        <div className="text-[11px] text-text3">👨‍🏫 {c.faculty} · {c.duration}</div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{c.credits} Cr</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {selectedCourses.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {selectedCourses.map(id => {
                  const c = courses.find(x => x.id === id);
                  return c ? (
                    <span key={id} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-xs font-medium text-primary">
                      {c.name}
                      <button onClick={() => toggleCourse(id)} className="opacity-70 hover:opacity-100">×</button>
                    </span>
                  ) : null;
                })}
              </div>
            )}
            <button onClick={nextStep} className="w-full py-3.5 rounded-lg gradient-bg-primary text-primary-foreground font-semibold mt-3 hover:opacity-90 transition">Continue →</button>
            <button onClick={() => setStep(1)} className="text-[13px] text-text3 hover:text-primary transition mt-2">← Back</button>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <div className="text-xs font-bold uppercase tracking-wider text-text3 pb-1.5 border-b border-border flex items-center gap-2">📋 Registration Summary</div>
            <p className="text-[13px] text-text2">Review your details. Login with <strong className="text-foreground">Email + Full Name + Phone</strong>.</p>
            <div className="bg-surface2 border border-border rounded-lg p-4 text-[13px] leading-[1.8] text-text2">
              <div className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1">
                <span className="text-text3">Student ID</span><span className="text-primary font-bold">{sid.trim()}</span>
                <span className="text-text3">Name</span><span>{fname} {lname}</span>
                <span className="text-text3">Email</span><span>{email}</span>
                <span className="text-text3">Phone</span><span>{phone}</span>
                <span className="text-text3">DOB</span><span>{dob}</span>
                <span className="text-text3">Qualification</span><span>{qual}</span>
                <span className="text-text3">Major</span><span>{major}</span>
                <span className="text-text3">Courses</span><span>{selectedCourses.map(id => courses.find(c => c.id === id)?.name).join(', ')}</span>
              </div>
              <div className="mt-3.5 p-2.5 rounded-lg bg-primary/[0.08] border border-primary/20 text-xs text-primary">
                🔑 <strong>Login:</strong> Email + Full Name + Phone Number
              </div>
            </div>
            <label className="flex items-start gap-2.5 mt-2 text-xs text-text3 leading-relaxed cursor-pointer">
              <input type="checkbox" checked={termsAccepted} onChange={e => setTermsAccepted(e.target.checked)} className="mt-0.5 accent-primary" />
              I agree to the Terms of Service and Privacy Policy.
            </label>
            <button onClick={handleSubmit} className="w-full py-3.5 rounded-lg gradient-bg-primary text-primary-foreground font-semibold mt-2 hover:opacity-90 transition">🎓 Complete Registration</button>
            <button onClick={() => setStep(2)} className="text-[13px] text-text3 hover:text-primary transition">← Back</button>
          </div>
        )}

        <div className="flex items-center gap-3 my-4 text-text3 text-xs">
          <div className="flex-1 h-px bg-border" /><span>or</span><div className="flex-1 h-px bg-border" />
        </div>
        <div className="text-center text-[13px] text-text3">
          Already have an account? <button onClick={() => navigate('/student-login')} className="text-primary font-semibold ml-1">Sign in →</button>
        </div>
        <button onClick={() => navigate('/')} className="text-[13px] text-text3 hover:text-primary transition mt-3 block mx-auto">← Back to Home</button>
      </div>
    </div>
  );
};

export default StudentRegister;
