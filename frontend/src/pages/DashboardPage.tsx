import { useAppSelector } from '../store/hooks';
import { UserDashboardPage } from './user/UserDashboardPage';
import { AdminDashboardPage } from './admin/AdminDashboardPage';

export const DashboardPage = () => {
  const { user } = useAppSelector((state) => state.auth);

  if (user?.role === 'ADMIN') {
    return <AdminDashboardPage />;
  }

  return <UserDashboardPage />;
};

export default DashboardPage;
