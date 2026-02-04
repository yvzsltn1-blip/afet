import React from 'react';
import { Area } from '../types';

interface AreaSelectorProps {
  areas: Area[];
  onSelect: (areaId: string) => void;
  username: string;
}

export const AreaSelector: React.FC<AreaSelectorProps> = ({ areas, onSelect, username }) => {
  return (
    <div className="min-h-[calc(100vh-5rem)] flex flex-col items-center justify-center p-4 sm:p-6 bg-slate-50">
      <div className="text-center mb-8 sm:mb-12 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Merhaba, {username}</h2>
        <p className="text-slate-500 mt-3 text-base sm:text-lg">İşlem yapmak istediğiniz görev bölgesini seçerek devam edin.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full">
        {areas.map((area, idx) => (
          <button
            key={area.id}
            onClick={() => onSelect(area.id)}
            className={`group relative bg-white rounded-2xl p-6 sm:p-8 text-left transition-all duration-300 border border-slate-200 hover:border-indigo-300 shadow-sm hover:shadow-xl hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-8`}
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity duration-300 transform group-hover:scale-110">
               <span className="text-8xl">{area.type === 'TENT' ? '⛺' : '🏠'}</span>
            </div>
            
            <div className="flex flex-col h-full justify-between relative z-10">
              <div className="flex items-start justify-between mb-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-md ${area.type === 'TENT' ? 'bg-orange-50 text-orange-500' : 'bg-blue-50 text-blue-500'}`}>
                  {area.type === 'TENT' ? '⛺' : '🏠'}
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${area.type === 'TENT' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                  {area.type === 'TENT' ? 'Çadırkent' : 'Konteyner'}
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors mb-1">{area.name}</h3>
                <p className="text-sm text-slate-400 font-medium">Bölge ID: {area.id.toUpperCase()}</p>
              </div>
              
              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between group-hover:border-indigo-50 transition-colors">
                <span className="text-sm font-semibold text-slate-600 group-hover:text-indigo-600">Paneli Aç</span>
                <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-indigo-600 flex items-center justify-center transition-colors">
                   <svg className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                   </svg>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};