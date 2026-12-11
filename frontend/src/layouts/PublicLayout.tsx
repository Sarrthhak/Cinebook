import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

export const PublicLayout = () => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  // If already authenticated, redirect to the protected root page (dashboard)
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div 
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at center, #1f2833 0%, #0b0c10 100%)',
        padding: '1.5rem',
      }}
    >
      <Outlet />
    </div>
  );
};

export default PublicLayout;
