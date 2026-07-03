'use client';

import { useState } from 'react';
import SidebarHR from '@/components/layout/SidebarHR';
import TopBar from '@/components/layout/TopBar';
import { useAuth } from '@/lib/hooks/useAuth';

export default function HRLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile TopBar */}
      <TopBar
        onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        userName={user?.user_metadata?.full_name || 'User'}
        userAvatar={user?.user_metadata?.avatar_url}
        unreadCount={0}
      />

      <div className="flex">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <SidebarHR />
        </div>

        {/* Mobile Sidebar (collapsible) */}
        <SidebarHR isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} />

        {/* Main Content */}
        <main className="flex-1 md:ml-64 pb-20 md:pb-0">
          <div className="p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
