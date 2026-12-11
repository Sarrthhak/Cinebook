import { Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { logout, setActiveTab } from '../store/authSlice';
import { LogOut, Bell, Clapperboard } from 'lucide-react';
import { Button } from 'primereact/button';

export const ProtectedLayout = () => {
  const { isAuthenticated, user, activeTab } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  // If not authenticated, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#0b0c10' }}>
      {/* Premium Navigation Header */}
      <header 
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          background: 'rgba(11, 12, 16, 0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '0.75rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {/* Brand Logo */}
        <Link 
          to="/" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            textDecoration: 'none',
            color: 'inherit'
          }}
        >
          <Clapperboard size={28} color="#e50914" />
          <span 
            style={{ 
              fontWeight: 800, 
              fontSize: '1.5rem', 
              letterSpacing: '1px',
              background: 'linear-gradient(90deg, #ffffff 0%, #e50914 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            CineBook
          </span>
        </Link>

        {/* Navigation items connected to global activeTab */}
        <nav style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          {user?.role === 'ADMIN' ? (
            <>
              <button 
                onClick={() => dispatch(setActiveTab('dashboard'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'dashboard' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', opacity: activeTab === 'dashboard' ? 1 : 0.75 }}
              >
                Dashboard
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('movies'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'movies' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', opacity: activeTab === 'movies' ? 1 : 0.75 }}
              >
                Movies
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('theatres'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'theatres' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', opacity: activeTab === 'theatres' ? 1 : 0.75 }}
              >
                Theatres
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('screens'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'screens' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', opacity: activeTab === 'screens' ? 1 : 0.75 }}
              >
                Screens
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('shows'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'shows' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', opacity: activeTab === 'shows' ? 1 : 0.75 }}
              >
                Shows
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('bookings'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'bookings' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', opacity: activeTab === 'bookings' ? 1 : 0.75 }}
              >
                Bookings
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('users'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'users' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', opacity: activeTab === 'users' ? 1 : 0.75 }}
              >
                Users
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('payments'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'payments' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', opacity: activeTab === 'payments' ? 1 : 0.75 }}
              >
                Payments
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => dispatch(setActiveTab('movies'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'movies' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer', opacity: activeTab === 'movies' ? 1 : 0.8 }}
              >
                Movies
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('bookings'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'bookings' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer', opacity: activeTab === 'bookings' ? 1 : 0.8 }}
              >
                Bookings
              </button>
              <button 
                onClick={() => dispatch(setActiveTab('profile'))} 
                style={{ background: 'transparent', border: 'none', color: activeTab === 'profile' ? '#c5a059' : '#f5f5f7', fontWeight: 600, fontSize: '0.95rem', cursor: 'pointer', opacity: activeTab === 'profile' ? 1 : 0.8 }}
              >
                Profile
              </button>
            </>
          )}
        </nav>

        {/* User profile controls & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Notifications */}
          <div style={{ cursor: 'pointer', position: 'relative', color: '#c5a059' }}>
            <Bell size={20} />
            <span 
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#e50914'
              }}
            />
          </div>

          {/* User Profile display */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div 
              style={{ 
                width: '36px', 
                height: '36px', 
                borderRadius: '50%', 
                background: 'linear-gradient(135deg, #c5a059 0%, #1f2833 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0b0c10',
                fontWeight: 'bold',
                fontSize: '0.9rem'
              }}
            >
              {user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f5f5f7' }}>
                {user?.firstName} {user?.lastName}
              </span>
              <span style={{ fontSize: '0.7rem', color: '#8b949e' }}>
                {user?.role || 'CUSTOMER'}
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <Button 
            icon={<LogOut size={16} />} 
            onClick={handleLogout} 
            className="p-button-text p-button-plain"
            style={{ 
              color: '#8b949e', 
              padding: '0.5rem',
              borderRadius: '50%',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            tooltip="Logout"
            tooltipOptions={{ position: 'bottom' }}
          />
        </div>
      </header>

      {/* Main Container */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>
        <Outlet />
      </main>

      {/* Premium Footer */}
      <footer 
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '1.5rem 2rem',
          textAlign: 'center',
          backgroundColor: '#07080a',
          fontSize: '0.85rem',
          color: '#8b949e'
        }}
      >
        <p>&copy; {new Date().getFullYear()} CineBook Inc. All Movie Tickets & Reservations Reserved.</p>
      </footer>
    </div>
  );
};

export default ProtectedLayout;
