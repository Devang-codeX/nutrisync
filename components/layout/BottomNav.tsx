'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Brain, Package, Calendar, User } from 'lucide-react';

const BottomNav: React.FC = () => {
  const pathname = usePathname();
  
  const navItems = [
    { href: '/dashboard', label: 'Home', icon: Home },
    { href: '/dashboard/coach', label: 'AI Coach', icon: Brain },
    { href: '/dashboard/kits', label: 'Kits', icon: Package },
    { href: '/dashboard/consultations', label: 'Consult', icon: Calendar },
    { href: '/dashboard/profile', label: 'Profile', icon: User },
  ];
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-50">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg transition-colors ${
                isActive ? 'text-nutrisync-green-600' : 'text-gray-500'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'text-nutrisync-green-600' : ''}`} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
