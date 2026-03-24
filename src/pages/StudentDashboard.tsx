import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, courseColors, courseEmojis } from '@/stores/useStore';
import type { Course, Enrollment } from '@/stores/useStore';

const StatusBadge = ({ status }: { status: string }) => {
  const cls = status === 'Active' ? 'bg-success/10 text-success' : status === 'Completed' ? 'bg-success/10 text-success' : status === 'Pending' ? 'bg-warning/10 text-warning' : 'bg-text3/15 text-text3';
  return <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cls}`}><span className="w-[5px] h-[5px] rounded-full bg-current" />{status}</span>;
};

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, courses, enrollments, logout, addEnrollment } = useStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [courseFilter, setCourseFilter] = useState('all');
  const [browseSearch, setBrowseSearch] = useState('');
  const [browseCategory, setBrowseCategory] = useState('All');
  const [browseView, setBrowseView] = useState<'grid' | 'list'>('grid');
  const [browseSort, setBrowseSort] = useState('name');
  const [detailCourse, setDetailCourse] = useState<Course | null>(null);

  useEffect(() => {
    if (!currentUser) navigate('/student-login');
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const myEnrollments = enrollments.filter(e => e.studentId === currentUser.id);
  const completed = myEnrollments.filter(e => e.status === 'Completed').length;
  const certs = completed;
  const myEnrolledIds = myEnrollments.map(e => e.courseId);

  const filteredMyCourses = courseFilter === 'all' ? myEnrollments :
    courseFilter === 'in-progress' ? myEnrollments.filter(e => e.status === 'Active') :
    myEnrollments.filter(e => e.status === 'Completed');

  // Browse
  let browseCourses = courses.filter(c => {
    const matchCat = browseCategory === 'All' || c.category === browseCategory;
    const q = browseSearch.toLowerCase();
    const matchQ = !q || c.name.toLowerCase().includes(q) || c.faculty.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  if (browseSort === 'enrolled') browseCourses = [...browseCourses].sort((a, b) => b.enrolled - a.enrolled);
  else if (browseSort === 'credits') browseCourses = [...browseCourses].sort((a, b) => b.credits - a.credits);
  else browseCourses = [...browseCourses].sort((a, b) => a.name.localeCompare(b.name));

  const handleEnroll = (courseId: string) => {
    addEnrollment(currentUser.id, courseId);
    setDetailCourse(null);
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const categories = ['All', 'Computer Science', 'Data Science', 'Mathematics', 'Engineering', 'Business', 'Science'];

  const renderCourseCard = (c: Course, enr?: Enrollment) => {
    const emoji = courseEmojis[c.category] || '📚';
    const bg = courseColors[c.category] || 'linear-gradient(135deg, #1e2a42, #0f1a2a)';
    const isEnrolled = myEnrolledIds.includes(c.id);
    const isFull = c.enrolled >= c.maxEnroll;
    const pct = Math.round((c.enrolled / c.maxEnroll) * 100);
    const seatsLeft = c.maxEnroll - c.enrolled;

    return (
      <div key={c.id} className="bg-card border border-border rounded-lg overflow-hidden transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]">
        <div className="h-[120px] flex items-center justify-center text-[50px] cursor-pointer" style={{ background: bg }} onClick={() => setDetailCourse(c)}>{emoji}</div>
        <div className="p-4">
          <div className="text-[11px] text-text3 font-semibold tracking-wider mb-1">{c.id} <span className="ml-1.5 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[10px] font-semibold">{c.category}</span></div>
          <div className="font-display text-base font-bold mb-1 cursor-pointer hover:text-primary transition" onClick={() => setDetailCourse(c)}>{c.name}</div>
          <div className="text-[13px] text-text2 mb-3">👨‍🏫 {c.faculty}</div>
          <div className="flex gap-3 flex-wrap">
            <span className="text-xs text-text3 font-medium">⏱️ {c.duration}</span>
            <span className="text-xs text-text3 font-medium">🎓 {c.credits} Credits</span>
          </div>
          {enr && (
            <div className="mt-3">
              <div className="bg-surface3 h-1 rounded-full overflow-hidden"><div className="h-full progress-bar-fill rounded-full" style={{ width: `${enr.progress}%` }} /></div>
              <div className="text-xs text-text2 mt-1">{enr.progress}% Complete</div>
            </div>
          )}
          <div className="h-1 bg-surface3 rounded-full overflow-hidden mt-2">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#10b981' }} />
          </div>
          <div className="text-[11px] text-text3 mt-1">{isFull ? '🔴 No seats' : `🟢 ${seatsLeft} seats`} · {pct}% filled</div>
        </div>
        <div className="p-3 border-t border-border">
          {isEnrolled ? (
            <button disabled className="w-full py-2.5 rounded-lg bg-surface3 text-text3 text-[13px] font-semibold cursor-default">✅ Enrolled</button>
          ) : isFull || c.status === 'Inactive' ? (
            <button disabled className="w-full py-2.5 rounded-lg bg-surface3 text-text3 text-[13px] font-semibold cursor-default">🚫 {isFull ? 'Full' : 'Unavailable'}</button>
          ) : (
            <button onClick={() => setDetailCourse(c)} className="w-full py-2.5 rounded-lg gradient-bg-primary text-primary-foreground text-[13px] font-semibold hover:opacity-90 transition">Enroll Now →</button>
          )}
        </div>
      </div>
    );
  };

  const navItems = [
    { id: 'overview', icon: '🏠', label: 'Dashboard', section: 'Main' },
    { id: 'my-courses', icon: '📋', label: 'My Enrollments', badge: myEnrollments.length, section: 'Learning' },
    { id: 'browse', icon: '🔍', label: 'Browse Courses', section: 'Learning' },
    { id: 'profile', icon: '👤', label: 'My Profile', section: 'Account' },
    { id: 'certificates', icon: '🏆', label: 'Certificates', badge: certs || undefined, section: 'Account' },
    { id: 'progress', icon: '📈', label: 'My Progress', section: 'Account' },
  ];

  let lastSection = '';

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-[272px] flex-shrink-0 bg-card border-r border-border flex flex-col sticky top-0 h-screen overflow-y-auto hidden lg:flex">
        <div className="p-4">
          <div className="flex items-center gap-2.5 px-2 pb-5 border-b border-border mb-2">
            <div className="w-[38px] h-[38px] rounded-[11px] gradient-bg-primary flex items-center justify-center text-[17px] font-extrabold text-primary-foreground font-display flex-shrink-0">M</div>
            <span className="font-bold">MOOC <span className="text-primary">DBMS</span></span>
          </div>
          <div className="flex gap-1.5 pt-3 pb-1">
            <div className="flex-1 bg-surface2 border border-border rounded-lg p-2 text-center">
              <div className="text-base font-bold text-primary font-display leading-none">{myEnrollments.length}</div>
              <div className="text-[9px] text-text3 font-semibold uppercase tracking-wider mt-0.5">Enrolled</div>
            </div>
            <div className="flex-1 bg-surface2 border border-border rounded-lg p-2 text-center">
              <div className="text-base font-bold text-primary font-display leading-none">{completed}</div>
              <div className="text-[9px] text-text3 font-semibold uppercase tracking-wider mt-0.5">Done</div>
            </div>
            <div className="flex-1 bg-surface2 border border-border rounded-lg p-2 text-center">
              <div className="text-base font-bold text-primary font-display leading-none">{certs}</div>
              <div className="text-[9px] text-text3 font-semibold uppercase tracking-wider mt-0.5">Certs</div>
            </div>
          </div>

          {navItems.map(item => {
            const showSection = item.section !== lastSection;
            lastSection = item.section;
            return (
              <div key={item.id}>
                {showSection && (
                  <div className="text-[10px] font-bold tracking-[0.1em] uppercase text-text3 mt-5 mb-1.5 px-2 flex items-center gap-1.5">
                    {item.section}<div className="flex-1 h-px bg-border" />
                  </div>
                )}
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-[10px] text-[13.5px] font-medium transition relative ${activeTab === item.id ? 'bg-primary/[0.18] text-primary border border-primary/[0.18]' : 'text-text2 hover:bg-surface2 hover:text-foreground border border-transparent'}`}
                >
                  {activeTab === item.id && <div className="absolute left-[-16px] top-1/2 -translate-y-1/2 w-[3px] h-[60%] bg-primary rounded-r" />}
                  <span className="w-[22px] text-center text-base">{item.icon}</span>
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`ml-auto text-[10px] font-bold px-[7px] py-[2px] rounded-full min-w-[20px] text-center ${item.id === 'certificates' ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground'}`}>{item.badge}</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-auto p-4 border-t border-border">
          <div className="bg-surface2 border border-border rounded-xl p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full gradient-bg-primary flex items-center justify-center text-sm font-bold text-primary-foreground flex-shrink-0">{currentUser.fname[0]}{currentUser.lname[0]}</div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold truncate">{currentUser.fname} {currentUser.lname}</div>
              <div className="text-[11px] text-text3">Student · Active</div>
            </div>
            <button onClick={handleLogout} className="text-text3 hover:text-destructive transition text-base p-1 rounded-md hover:bg-destructive/10" title="Logout">⏻</button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-8 py-5 border-b border-border bg-card sticky top-0 z-10">
          <div className="font-display text-xl font-bold">
            {activeTab === 'overview' ? 'Dashboard' : activeTab === 'my-courses' ? 'My Enrollments' : activeTab === 'browse' ? 'Browse Courses' : activeTab === 'profile' ? 'My Profile' : activeTab === 'certificates' ? 'Certificates' : 'My Progress'}
          </div>
        </div>
        <div className="p-8">

          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
                {[
                  { icon: '📋', val: myEnrollments.length, label: 'My Enrollments', trend: `+${myEnrollments.length}`, color: 'primary' },
                  { icon: '✅', val: completed, label: 'Completed', trend: `+${completed}`, color: 'success' },
                  { icon: '🔍', val: courses.filter(c => !myEnrolledIds.includes(c.id) && c.status !== 'Inactive').length, label: 'Available', trend: '+New', color: 'sky' },
                  { icon: '🏆', val: certs, label: 'Certificates', color: 'warning' },
                ].map((s, i) => (
                  <div key={i} className="bg-card border border-border rounded-lg p-5 hover:border-primary hover:-translate-y-0.5 transition cursor-pointer" onClick={() => i === 0 ? setActiveTab('my-courses') : i === 2 ? setActiveTab('browse') : undefined}>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="w-10 h-10 rounded-[10px] bg-primary/10 flex items-center justify-center text-lg">{s.icon}</div>
                      {s.trend && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-success/10 text-success">{s.trend}</span>}
                    </div>
                    <div className="text-[32px] font-bold font-display mb-1">{s.val}</div>
                    <div className="text-[13px] text-text2">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mb-7 flex-wrap">
                <button onClick={() => setActiveTab('browse')} className="flex items-center gap-2 px-5 py-3 rounded-[10px] gradient-bg-primary text-primary-foreground font-semibold text-sm transition hover:opacity-90">🔍 Browse & Enroll →</button>
                <button onClick={() => setActiveTab('my-courses')} className="flex items-center gap-2 px-5 py-3 rounded-[10px] bg-card border border-border text-text2 font-medium text-sm hover:border-primary hover:text-primary transition">📋 View Enrollments</button>
                <button onClick={() => setActiveTab('progress')} className="flex items-center gap-2 px-5 py-3 rounded-[10px] bg-card border border-border text-text2 font-medium text-sm hover:border-success hover:text-success transition">📈 Track Progress</button>
              </div>

              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-lg font-bold">Courses In Progress</h3>
                <button onClick={() => setActiveTab('my-courses')} className="text-sm text-text2 bg-surface2 border border-border px-4 py-2 rounded-lg hover:border-primary hover:text-primary transition">View All →</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {myEnrollments.filter(e => e.status === 'Active').slice(0, 6).map(e => {
                  const c = courses.find(x => x.id === e.courseId);
                  return c ? renderCourseCard(c, e) : null;
                })}
                {myEnrollments.filter(e => e.status === 'Active').length === 0 && (
                  <div className="col-span-full text-center py-16 text-text3"><div className="text-5xl mb-4">📭</div><p>No active courses</p></div>
                )}
              </div>
            </div>
          )}

          {/* My Courses */}
          {activeTab === 'my-courses' && (
            <div className="animate-fade-in">
              <div className="flex gap-0.5 bg-surface2 rounded-lg p-1 w-fit mb-6">
                {['all', 'in-progress', 'completed'].map(f => (
                  <button key={f} onClick={() => setCourseFilter(f)}
                    className={`px-5 py-2 rounded-md text-sm font-medium transition ${courseFilter === f ? 'bg-card text-foreground shadow-md' : 'text-text2 hover:text-foreground'}`}>
                    {f === 'all' ? 'All' : f === 'in-progress' ? 'In Progress' : 'Completed'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredMyCourses.map(e => {
                  const c = courses.find(x => x.id === e.courseId);
                  return c ? renderCourseCard(c, e) : null;
                })}
                {filteredMyCourses.length === 0 && (
                  <div className="col-span-full text-center py-16 text-text3"><div className="text-5xl mb-4">📭</div><p>No courses found</p></div>
                )}
              </div>
            </div>
          )}

          {/* Browse */}
          {activeTab === 'browse' && (
            <div className="animate-fade-in">
              <div className="bg-gradient-to-r from-primary/[0.08] to-secondary/[0.08] border border-border rounded-lg p-7 mb-6 flex items-center justify-between flex-wrap gap-5">
                <div>
                  <h2 className="font-display text-[26px] font-extrabold mb-1">🔍 Explore Courses</h2>
                  <p className="text-sm text-text2">Discover courses taught by expert faculty</p>
                </div>
                <div className="flex gap-7">
                  <div><div className="text-[22px] font-bold text-primary font-display">{courses.length}</div><div className="text-[11px] text-text3">Total</div></div>
                  <div><div className="text-[22px] font-bold text-primary font-display">{courses.filter(c => c.enrolled < c.maxEnroll && c.status !== 'Inactive').length}</div><div className="text-[11px] text-text3">Available</div></div>
                  <div><div className="text-[22px] font-bold text-primary font-display">{myEnrollments.length}</div><div className="text-[11px] text-text3">Enrolled</div></div>
                </div>
              </div>

              <div className="flex gap-3 flex-wrap mb-5">
                <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-card border border-border rounded-lg px-3.5 py-2.5">
                  <span className="text-text3">🔍</span>
                  <input className="bg-transparent border-none outline-none text-foreground text-sm w-full placeholder:text-text3" placeholder="Search..." value={browseSearch} onChange={e => setBrowseSearch(e.target.value)} />
                </div>
                <select className="px-3.5 py-2.5 rounded-lg bg-card border border-border text-text2 text-[13px] outline-none" value={browseSort} onChange={e => setBrowseSort(e.target.value)}>
                  <option value="name">Sort: Name</option><option value="enrolled">Sort: Popular</option><option value="credits">Sort: Credits</option>
                </select>
              </div>

              <div className="flex gap-2 flex-wrap mb-5">
                {categories.map(cat => (
                  <button key={cat} onClick={() => setBrowseCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${browseCategory === cat ? 'bg-primary/15 border-primary text-primary' : 'bg-card border-border text-text2 hover:border-primary hover:text-primary'}`}>
                    {cat}
                  </button>
                ))}
              </div>

              <div className="text-xs text-text3 mb-4">{browseCourses.length} courses</div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {browseCourses.map(c => renderCourseCard(c))}
                {browseCourses.length === 0 && (
                  <div className="col-span-full text-center py-16 text-text3"><div className="text-5xl mb-3">🔎</div><p>No courses found</p></div>
                )}
              </div>
            </div>
          )}

          {/* Profile */}
          {activeTab === 'profile' && (
            <div className="animate-fade-in">
              <div className="bg-card border border-border rounded-lg p-7 mb-6 flex items-center gap-6">
                <div className="w-[72px] h-[72px] rounded-full gradient-bg-primary flex items-center justify-center text-[28px] font-bold text-primary-foreground flex-shrink-0">{currentUser.fname[0]}{currentUser.lname[0]}</div>
                <div>
                  <h2 className="font-display text-2xl font-bold mb-1">{currentUser.fname} {currentUser.lname}</h2>
                  <p className="text-sm text-text2">Student ID: {currentUser.id} · {currentUser.qual} in {currentUser.major}</p>
                  <div className="mt-2"><StatusBadge status={currentUser.status} /></div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: 'Personal', rows: [['Full Name', `${currentUser.fname} ${currentUser.lname}`], ['Age', currentUser.age], ['Gender', currentUser.gender], ['DOB', currentUser.dob], ['Nationality', currentUser.nationality]] },
                  { title: 'Academic', rows: [['Student ID', currentUser.id], ['Qualification', currentUser.qual], ['Major', currentUser.major], ['Courses', myEnrollments.length]] },
                  { title: 'Contact', rows: [['Email', currentUser.email], ['Phone', currentUser.phone], ['Emergency', currentUser.emerg || 'N/A']] },
                  { title: 'Address', rows: [['Address', currentUser.address || 'N/A'], ['City', currentUser.city || 'N/A'], ['State', currentUser.state || 'N/A']] },
                ].map(card => (
                  <div key={card.title} className="bg-card border border-border rounded-lg p-5">
                    <h4 className="text-sm font-semibold text-text2 uppercase tracking-wider mb-4">{card.title}</h4>
                    {card.rows.map(([label, val]) => (
                      <div key={String(label)} className="flex items-start justify-between py-2.5 border-b border-border/50 last:border-none">
                        <span className="text-[13px] text-text3">{label}</span>
                        <span className="text-[13px] font-medium text-right">{String(val)}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certificates */}
          {activeTab === 'certificates' && (
            <div className="animate-fade-in">
              <h3 className="font-display text-lg font-bold mb-5">🏆 My Certificates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {myEnrollments.filter(e => e.status === 'Completed').map(e => {
                  const c = courses.find(x => x.id === e.courseId);
                  if (!c) return null;
                  return (
                    <div key={e.id} className="bg-card border border-warning rounded-lg overflow-hidden">
                      <div className="h-[120px] flex items-center justify-center text-5xl" style={{ background: 'linear-gradient(135deg, #2d2212, #1a1400)' }}>🏆</div>
                      <div className="p-4">
                        <div className="text-[11px] text-text3 font-semibold">{c.id}</div>
                        <div className="font-display font-bold mb-1">Certificate of Completion</div>
                        <div className="text-[13px] text-text2">{c.name}</div>
                        <div className="text-xs text-text3 mt-2">📅 {e.date}</div>
                      </div>
                    </div>
                  );
                })}
                {completed === 0 && <div className="col-span-full text-center py-16 text-text3"><div className="text-5xl mb-4">🏆</div><p>Complete courses to earn certificates!</p></div>}
              </div>
            </div>
          )}

          {/* Progress */}
          {activeTab === 'progress' && (
            <div className="animate-fade-in">
              <h3 className="font-display text-lg font-bold mb-5">📈 My Progress</h3>
              {myEnrollments.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                    <div className="bg-card border border-border rounded-lg p-5"><div className="text-2xl font-bold font-display">{myEnrollments.length}</div><div className="text-[13px] text-text2">Total Enrolled</div></div>
                    <div className="bg-card border border-border rounded-lg p-5"><div className="text-2xl font-bold font-display">{Math.round(myEnrollments.reduce((a, e) => a + e.progress, 0) / myEnrollments.length)}%</div><div className="text-[13px] text-text2">Avg. Progress</div></div>
                    <div className="bg-card border border-border rounded-lg p-5"><div className="text-2xl font-bold font-display">{completed}</div><div className="text-[13px] text-text2">Completed</div></div>
                    <div className="bg-card border border-border rounded-lg p-5"><div className="text-2xl font-bold font-display">{myEnrollments.filter(e => e.status === 'Active').length}</div><div className="text-[13px] text-text2">In Progress</div></div>
                  </div>
                  <div className="bg-card border border-border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead><tr className="border-b border-border bg-surface2">
                        {['Course', 'Faculty', 'Duration', 'Progress', 'Status', 'Enrolled'].map(h => (
                          <th key={h} className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-text3">{h}</th>
                        ))}
                      </tr></thead>
                      <tbody>
                        {myEnrollments.map(e => {
                          const c = courses.find(x => x.id === e.courseId);
                          if (!c) return null;
                          return (
                            <tr key={e.id} className="border-b border-border/60 hover:bg-surface2 transition">
                              <td className="px-4 py-3 text-sm">{c.name}</td>
                              <td className="px-4 py-3 text-[13px] text-text2">{c.faculty}</td>
                              <td className="px-4 py-3 text-[13px]">{c.duration}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-24 bg-surface3 h-1.5 rounded-full overflow-hidden"><div className="h-full progress-bar-fill rounded-full" style={{ width: `${e.progress}%` }} /></div>
                                  <span className="text-xs font-semibold text-primary">{e.progress}%</span>
                                </div>
                              </td>
                              <td className="px-4 py-3"><StatusBadge status={e.status} /></td>
                              <td className="px-4 py-3 text-[13px] text-text3">{e.date}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="text-center py-16 text-text3"><div className="text-5xl mb-4">📈</div><p>No courses enrolled yet</p>
                  <button onClick={() => setActiveTab('browse')} className="mt-4 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm">Browse Courses →</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Course Detail Modal */}
      {detailCourse && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[1000] flex items-center justify-center p-5" onClick={() => setDetailCourse(null)}>
          <div className="bg-card border border-border rounded-[20px] w-full max-w-[520px] max-h-[90vh] overflow-y-auto animate-modal-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-7 py-5 border-b border-border">
              <h3 className="font-display text-xl font-bold">Course Details</h3>
              <button onClick={() => setDetailCourse(null)} className="w-8 h-8 rounded-lg bg-surface2 text-text2 flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground transition">✕</button>
            </div>
            <div className="p-7">
              <div className="h-40 rounded-xl flex items-center justify-center text-6xl mb-5" style={{ background: courseColors[detailCourse.category] || '#1e2a42' }}>
                {courseEmojis[detailCourse.category] || '📚'}
              </div>
              <div className="flex gap-2 mb-2">
                <span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-[11px] font-semibold">{detailCourse.id}</span>
                <span className="px-2.5 py-0.5 bg-success/10 text-success rounded-full text-[11px] font-semibold">{detailCourse.category}</span>
              </div>
              <h2 className="font-display text-[22px] font-extrabold mb-1.5">{detailCourse.name}</h2>
              <p className="text-sm text-text2 leading-relaxed mb-4">{detailCourse.desc}</p>
              <div className="grid grid-cols-2 gap-2.5 mb-4">
                {[
                  ['Faculty', `👨‍🏫 ${detailCourse.faculty}`],
                  ['Department', `🏛️ ${detailCourse.dept}`],
                  ['Duration', `⏱️ ${detailCourse.duration}`],
                  ['Credits', `🎓 ${detailCourse.credits} Credits`],
                  ['Status', detailCourse.status],
                  ['Enrollment', `${detailCourse.enrolled} / ${detailCourse.maxEnroll}`],
                ].map(([label, val]) => (
                  <div key={String(label)} className="bg-surface2 rounded-lg px-3.5 py-3">
                    <div className="text-[11px] text-text3 font-semibold uppercase tracking-wider mb-0.5">{label}</div>
                    <div className="text-sm font-semibold">{val}</div>
                  </div>
                ))}
              </div>
              {myEnrolledIds.includes(detailCourse.id) ? (
                <div className="flex items-center gap-2.5 p-3.5 bg-success/10 border border-success/30 rounded-lg text-success font-semibold">✅ You are enrolled in this course</div>
              ) : detailCourse.enrolled >= detailCourse.maxEnroll ? (
                <button disabled className="w-full py-3.5 rounded-lg bg-surface3 text-text3 font-bold cursor-default">🚫 Course is Full</button>
              ) : (
                <button onClick={() => handleEnroll(detailCourse.id)} className="w-full py-3.5 rounded-lg gradient-bg-primary text-primary-foreground font-bold text-[15px] hover:opacity-90 transition">🎓 Enroll in This Course</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
