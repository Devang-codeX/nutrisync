'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, Bell, User, LogOut, Settings } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';

interface TopBarProps {
  onMenuToggle?: () => void;
  userName?: string;
  userAvatar?: string;
  unreadCount?: number;
}

const TopBar: React.FC<TopBarProps> = ({
  onMenuToggle,
  userName = 'User',
  userAvatar,
  unreadCount = 0,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  
  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-6">
      {/* Left side - Hamburger + Logo */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-nutrisync-green-400 rounded-lg flex items-center justify-center">
            <span className="text-nutrisync-green-900 font-bold text-lg">N</span>
          </div>
          <span className="text-xl font-bold text-gray-900 hidden sm:block">NutriSync</span>
        </div>
      </div>
      
      {/* Right side - Notifications + User */}
      <div className="flex items-center space-x-4">
        {/* Notification Bell */}
        <button className="relative p-2 rounded-lg hover:bg-gray-100">
          <Bell className="w-6 h-6 text-gray-600" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </button>
        
        {/* User Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100"
          >
            <Avatar
              src={userAvatar}
              initials={userName.charAt(0).toUpperCase()}
              size="sm"
            />
            <span className="hidden md:block font-medium text-gray-700">{userName}</span>
          </button>
          
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
              <Link
                href="/dashboard/profile"
                className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50"
                onClick={() => setShowDropdown(false)}
              >
                <User className="w-4 h-4" />
                <span>Profile</span>
              </Link>
              <Link
                href="/dashboard/settings"
                className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50"
                onClick={() => setShowDropdown(false)}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </Link>
              <hr className="my-2" />
              <button
                className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50 w-full text-left text-red-600"
                onClick={() => setShowDropdown(false)}
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
