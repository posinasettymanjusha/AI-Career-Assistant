import { Outlet } from 'react-router-dom';
import { TopNav } from '../components/layout/TopNav';

export function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <TopNav />
      <main className="max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
