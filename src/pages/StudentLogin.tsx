import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/stores/useStore';
import { toast } from 'sonner';

const StudentLogin = () => {
  const navigate = useNavigate();
  const loginStudent = useStore(s => s.loginStudent);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleLogin = () => {
    if (!email || !name || !phone) {
      toast.error('Please fill in all three fields to sign in');
      return;
    }
    const student = loginStudent(email, name, phone);
    if (student) {
      toast.success(`Welcome back, ${student.fname}! 👋`);
      navigate('/student-dashboard');
    } else {
      toast.error('No matching account found. Check your details or register.');
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left side */}
      <div className="flex-1 hidden md:flex flex-col items-center justify-center p-10"
        style={{ background: `radial-gradient(ellipse at 30% 50%, rgba(59,130,246,0.1) 0%, transparent 60%), hsl(var(--background))` }}>
        <div className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 rounded-xl gradient-bg-primary flex items-center justify-center text-xl font-extrabold text-primary-foreground font-display">M</div>
          <span className="text-xl font-bold">MOOC <span className="text-primary">DBMS</span></span>
        </div>
        <div className="text-center max-w-[380px]">
          <h2 className="font-display text-4xl font-extrabold leading-tight mb-4">Continue your learning journey</h2>
          <p className="text-[15px] text-text2 leading-relaxed">Access thousands of courses, track your progress, and connect with expert faculty — all in one place.</p>
        </div>
        <div className="flex gap-8 mt-10">
          <div className="text-center"><div className="text-[28px] font-bold text-primary font-display">248</div><div className="text-xs text-text3">Courses</div></div>
          <div className="text-center"><div className="text-[28px] font-bold text-primary font-display">1.2K</div><div className="text-xs text-text3">Students</div></div>
          <div className="text-center"><div className="text-[28px] font-bold text-primary font-display">86</div><div className="text-xs text-text3">Faculty</div></div>
        </div>
      </div>

      {/* Right side */}
      <div className="w-full md:w-[440px] flex-shrink-0 bg-card border-l border-border flex flex-col items-center justify-center px-10 py-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold mb-6">🎓 Student Login</div>
        <h2 className="font-display text-[28px] font-bold mb-1.5">Welcome back</h2>
        <p className="text-sm text-text2 mb-8">Sign in using your registered details</p>

        <div className="w-full space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-text2 mb-1.5">Email Address *</label>
            <input className="w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-text3 transition"
              type="email" placeholder="yourname@email.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="flex gap-3.5">
            <div className="flex-1">
              <label className="block text-[13px] font-medium text-text2 mb-1.5">Full Name *</label>
              <input className="w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-text3 transition"
                type="text" placeholder="First Last" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="flex-1">
              <label className="block text-[13px] font-medium text-text2 mb-1.5">Phone Number *</label>
              <input className="w-full px-4 py-3 rounded-lg bg-surface2 border border-border text-foreground text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 placeholder:text-text3 transition"
                type="tel" placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
          </div>
          <button onClick={handleLogin} className="w-full py-3.5 rounded-lg gradient-bg-primary text-primary-foreground font-semibold text-[15px] transition hover:opacity-90 hover:-translate-y-0.5 mt-2">
            Sign In →
          </button>
        </div>

        <div className="mt-5 text-center text-[13px] text-text3">
          Don't have an account?{' '}
          <button onClick={() => navigate('/student-register')} className="text-primary font-semibold ml-1 hover:underline">Register here →</button>
        </div>
        <button onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-[13px] text-text3 mt-5 hover:text-primary transition">← Back to Home</button>
      </div>
    </div>
  );
};

export default StudentLogin;
