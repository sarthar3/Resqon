import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks';
import { useEffect } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
    } else if (allowedRoles && !allowedRoles.includes(user?.role || '')) {
      navigate('/');
    }
  }, [isAuthenticated, user, allowedRoles, navigate]);

  if (!isAuthenticated) return null;

  return <>{children}</>;
};

interface LayoutProps {
  children: ReactNode;
  sidebar?: ReactNode;
  topbar?: ReactNode;
}

export const Layout = ({ children, sidebar, topbar }: LayoutProps) => {
  return (
    <div className="flex h-screen bg-gray-50">
      {sidebar && <aside className="w-64 bg-gray-900 text-white">{sidebar}</aside>}
      <div className="flex-1 flex flex-col">
        {topbar && <header className="bg-white border-b border-gray-200 shadow-sm">{topbar}</header>}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
};
