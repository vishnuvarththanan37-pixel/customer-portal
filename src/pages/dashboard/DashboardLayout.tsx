import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.role === 'admin';

  const nav = (path: string) => navigate(`/dashboard${path ? '/' + path : ''}`);

  const isActive = (path: string) => {
    const full = `/dashboard${path ? '/' + path : ''}`;
    if (path === '') return location.pathname === '/dashboard' || location.pathname === '/dashboard/';
    return location.pathname.startsWith(full);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="w-full px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition">
              <i className="fa-solid fa-hotel text-primary text-xl"></i>
              <span className="font-semibold tracking-[0.25em] uppercase text-sm text-slate-900">Ocean View</span>
            </Link>
            <span className="text-[10px] uppercase tracking-[0.35em] px-3 py-1 rounded-full border border-slate-300 bg-slate-100 text-slate-600">
              {isAdmin ? 'Admin Dashboard' : 'Customer Dashboard'}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs md:text-sm text-slate-600">
            <div className="hidden md:block">
              <span className="text-slate-500">Welcome,</span>
              <span className="font-semibold text-slate-900 ml-1">{user?.name}</span>
              <span className={`ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ${isAdmin ? 'bg-purple-600' : 'bg-primary'}`}>
                {user?.role?.toUpperCase()}
              </span>
            </div>
            <Link to="/" className="flex items-center gap-1.5 hover:text-slate-900 transition">
              <i className="fa-solid fa-house text-xs"></i> Home
            </Link>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-white hover:bg-primary/90 transition shadow"
            >
              <i className="fa-solid fa-right-from-bracket"></i> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 w-full px-6 py-8 flex gap-8">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="mb-2">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500 mb-3">Navigation</p>
            <nav className="space-y-1 text-sm">
              <button onClick={() => nav('')}
                className={`w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-lg transition font-medium ${isActive('') ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}>
                <i className="fa-solid fa-chart-pie w-4 text-center"></i>
                {isAdmin ? 'Admin Overview' : 'Overview'}
              </button>
              <button onClick={() => nav('reservations')}
                className={`w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-lg transition font-medium ${isActive('reservations') ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}>
                <i className="fa-solid fa-list-check w-4 text-center"></i>
                My Reservations
              </button>
              {!isAdmin && (
                <button onClick={() => nav('reservations/add')}
                  className={`w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-lg transition font-medium ${isActive('reservations/add') ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}>
                  <i className="fa-solid fa-calendar-plus w-4 text-center"></i>
                  Book a Room
                </button>
              )}
              {!isAdmin && (
                <button onClick={() => nav('profile')}
                  className={`w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-lg transition font-medium ${isActive('profile') ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-700 hover:bg-slate-100'}`}>
                  <i className="fa-solid fa-circle-user w-4 text-center"></i>
                  My Profile
                </button>
              )}
            </nav>
          </div>
          <div className="mt-auto text-xs text-slate-500">
            <p className="font-semibold text-slate-700 mb-1">Account</p>
            <p>Email: <span className="text-slate-700">{user?.email}</span></p>
          </div>
        </aside>

        {/* Content */}
        <section className="flex-1 space-y-8">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
