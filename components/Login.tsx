import React, { useState } from 'react';
import { Button } from './Button';
import { Input } from './Input';

interface LoginProps {
  onLogin: (username: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length < 3) {
      setError('Kullanıcı adı en az 3 karakter olmalıdır.');
      return;
    }
    // Simple mock auth
    onLogin(username);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 via-slate-200 to-indigo-100">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50 p-8 sm:p-10 transition-all duration-300 hover:shadow-indigo-200/50">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-red-600 to-orange-500 shadow-lg shadow-red-500/30 mb-6">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Hoş Geldiniz</h2>
          <p className="text-slate-500 mt-3 text-sm font-medium">Afet Yönetim ve Barınma Takip Sistemi</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Kullanıcı Adı"
            type="text"
            className="bg-white/50 focus:bg-white transition-all"
            placeholder="Kullanıcı adınızı giriniz"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError('');
            }}
          />
          
          <div className="space-y-1">
            <Input
              label="Şifre"
              type="password"
              className="bg-white/50 focus:bg-white transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
            />
          </div>

          {error && (
            <div className="p-4 bg-red-50/80 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <Button type="submit" className="w-full py-3.5 text-base bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20 active:scale-[0.98]">
            Sisteme Giriş Yap
          </Button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="text-xs text-center text-slate-400 font-medium uppercase tracking-wide mb-3">Demo Erişim Bilgileri</p>
          <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-600">
            <span className="px-3 py-1 bg-slate-100 rounded-full border border-slate-200">admin</span>
            <span className="px-3 py-1 bg-slate-100 rounded-full border border-slate-200">ahmet_bey</span>
            <span className="px-3 py-1 bg-slate-100 rounded-full border border-slate-200">salim</span>
          </div>
        </div>
      </div>
    </div>
  );
};