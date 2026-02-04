import React from 'react';
import { Button } from './Button';
import { User, Area } from '../types';

interface HeaderProps {
  user: User | null;
  userArea?: Area | null;
  onLogout: () => void;
  onSwitchArea?: () => void;
  showSwitchButton?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  user, 
  userArea, 
  onLogout, 
  onSwitchArea,
  showSwitchButton 
}) => {
  const getRoleLabel = () => {
    if (!user) return '';
    if (user.role === 'ADMIN') return 'Sistem Yöneticisi';
    if (user.role === 'UNIT_MANAGER') return 'Çadır/Birim Sorumlusu';
    return userArea ? userArea.name : 'Alan Seçilmedi';
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-40 transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-red-600 to-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/20 text-white">
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-base sm:text-lg font-bold text-slate-900 leading-tight tracking-tight">AFET YÖNETİM</span>
            <span className="text-[10px] sm:text-xs text-slate-500 font-medium tracking-wide">Barınma Takip Sistemi</span>
          </div>
        </div>
        
        {/* User Actions */}
        {user && (
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="text-right hidden md:block">
              <div className="text-sm font-semibold text-slate-900">{user.username}</div>
              <div className="text-xs text-slate-500 font-medium">
                {user.role === 'ADMIN' && userArea 
                  ? <span className="text-indigo-600">{userArea.name}</span> 
                  : getRoleLabel()}
              </div>
            </div>
            
            {/* Mobile User Icon (Only visible on small screens) */}
             <div className="md:hidden w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs uppercase border border-slate-200">
              {user.username.substring(0,2)}
            </div>
            
            <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

            {showSwitchButton && onSwitchArea && (
               <Button variant="secondary" onClick={onSwitchArea} className="text-xs py-1.5 px-3 h-9 hidden sm:flex">
                 Bölge Değiştir
               </Button>
            )}

            <Button variant="ghost" onClick={onLogout} className="text-sm border border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 h-9 px-3">
              <span className="hidden sm:inline">Çıkış</span>
              <svg className="w-4 h-4 sm:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};