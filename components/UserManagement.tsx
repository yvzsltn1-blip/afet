import React, { useState, useEffect } from 'react';
import { User, Area, Role } from '../types';
import { Button } from './Button';
import { Input } from './Input';

interface UserManagementProps {
  currentUserRole: Role;
  users: User[];
  areas: Area[];
  onAddUser: (username: string, role: Role, assignedAreaIds: string[]) => { success: boolean, error?: string };
  onDeleteUser: (userId: string) => void;
  onUpdateUser: (userId: string, role: Role, areaIds: string[]) => void;
}

export const UserManagement: React.FC<UserManagementProps> = ({ 
  currentUserRole,
  users, 
  areas, 
  onAddUser, 
  onDeleteUser,
  onUpdateUser
}) => {
  const [mode, setMode] = useState<'NEW' | 'EXISTING'>('NEW');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<Role>('UNIT_MANAGER');
  const [selectedAreaIds, setSelectedAreaIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  
  const visibleUsers = currentUserRole === 'ADMIN' 
    ? users 
    : users.filter(u => u.role === 'UNIT_MANAGER');

  useEffect(() => {
    setFormError(null);
    if (mode === 'NEW') {
      setUsername('');
      setRole(currentUserRole === 'ADMIN' ? 'MANAGER' : 'UNIT_MANAGER');
      setSelectedAreaIds([]);
      setSelectedUserId('');
    } else if (mode === 'EXISTING' && selectedUserId) {
      const existingUser = users.find(u => u.id === selectedUserId);
      if (existingUser) {
        setUsername(existingUser.username);
        setRole(existingUser.role);
        setSelectedAreaIds(existingUser.assignedAreaIds);
      }
    }
  }, [mode, selectedUserId, users, currentUserRole]);

  const toggleAreaSelection = (areaId: string) => {
    if (selectedAreaIds.includes(areaId)) {
      setSelectedAreaIds(selectedAreaIds.filter(id => id !== areaId));
    } else {
      setSelectedAreaIds([...selectedAreaIds, areaId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    
    if (mode === 'NEW') {
      if (!username.trim()) return;
      const result = onAddUser(username, role, selectedAreaIds);
      if (result.success) {
        setUsername('');
        setSelectedAreaIds([]);
      } else {
        setFormError(result.error || "Bilinmeyen bir hata oluştu.");
      }
    } else {
      if (selectedUserId) {
        onUpdateUser(selectedUserId, role, selectedAreaIds);
        alert("Kullanıcı güncellendi.");
      }
    }
  };

  const triggerEditFromTable = (user: User) => {
    setMode('EXISTING');
    setSelectedUserId(user.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Form Section */}
      <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm">
              {mode === 'NEW' ? '+' : '✎'}
            </span>
            {mode === 'NEW' ? 'Yeni Kullanıcı' : 'Kullanıcı Düzenle'}
          </h2>
          <div className="flex bg-slate-100 p-1 rounded-lg">
             <button onClick={() => setMode('NEW')} className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${mode === 'NEW' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>Yeni</button>
             <button onClick={() => setMode('EXISTING')} className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${mode === 'EXISTING' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>Düzenle</button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'EXISTING' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Düzenlenecek Kişi</label>
              <select 
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
              >
                <option value="">-- Kullanıcı Seçin --</option>
                {visibleUsers.map(u => (
                  <option key={u.id} value={u.id}>{u.username} ({u.role})</option>
                ))}
              </select>
            </div>
          )}

          <div>
             <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
               {mode === 'NEW' ? 'Kullanıcı Adı' : 'Kullanıcı Adını Değiştir'}
             </label>
             <Input 
               value={username} 
               onChange={e => { setUsername(e.target.value); setFormError(null); }} 
               placeholder="Örn: ahmet_yilmaz"
               className="rounded-xl"
             />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Yetki Seviyesi</label>
            <select 
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none disabled:bg-slate-100 disabled:text-slate-400"
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              disabled={currentUserRole !== 'ADMIN'} 
            >
              {currentUserRole === 'ADMIN' && <option value="ADMIN">👑 Sistem Yöneticisi</option>}
              {currentUserRole === 'ADMIN' && <option value="MANAGER">🏗️ Bölge Yöneticisi</option>}
              <option value="UNIT_MANAGER">⛺ Çadır/Birim Sorumlusu</option>
            </select>
            <p className="text-[10px] text-slate-400 mt-1.5 px-1">
              {role === 'ADMIN' && 'Tam yetkili sistem yöneticisi.'}
              {role === 'MANAGER' && 'Belirlenen bölgeleri ve içindeki birimleri yönetebilir.'}
              {role === 'UNIT_MANAGER' && 'Sadece kendisine atanan çadır veya konteynerleri görebilir.'}
            </p>
          </div>
          
          {role === 'MANAGER' && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Sorumlu Olduğu Bölgeler 
              </label>
              <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-1">
                {areas.map(area => (
                  <div 
                    key={area.id}
                    onClick={() => toggleAreaSelection(area.id)}
                    className={`cursor-pointer p-2.5 rounded-lg border flex items-center justify-between transition-all select-none ${
                      selectedAreaIds.includes(area.id)
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                        : 'bg-white border-slate-200 hover:border-indigo-300 text-slate-700'
                    }`}
                  >
                    <span className="text-sm font-medium">{area.name}</span>
                    {selectedAreaIds.includes(area.id) && (
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="pt-2">
             <Button type="submit" disabled={mode === 'NEW' ? !username : !selectedUserId} className="w-full justify-center py-2.5 rounded-xl text-sm font-semibold">
               {mode === 'NEW' ? 'Kullanıcı Oluştur' : 'Değişiklikleri Kaydet'}
             </Button>
             
             {formError && (
               <div className="mt-4 w-full bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-3 text-sm text-red-800 animate-in fade-in slide-in-from-top-1 shadow-sm">
                 <svg className="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                 </svg>
                 <span className="whitespace-pre-wrap font-medium text-xs">{formError}</span>
               </div>
             )}
          </div>
        </form>
      </div>

      {/* List Section */}
      <div className="lg:col-span-7 space-y-4">
         <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Kayıtlı Kullanıcılar</h3>
              <span className="text-xs font-semibold bg-slate-200 text-slate-600 px-2 py-1 rounded-full">{visibleUsers.length}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Kullanıcı</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Rol</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Detay</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">İşlem</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {visibleUsers.map(user => (
                    <tr key={user.id} className="hover:bg-slate-50 group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                            {user.username.substring(0,2).toUpperCase()}
                          </div>
                          <div className="font-medium text-slate-900 text-sm">{user.username}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                          user.role === 'ADMIN' ? 'bg-red-50 text-red-700 border-red-100' :
                          user.role === 'MANAGER' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                          'bg-emerald-50 text-emerald-700 border-emerald-100'
                        }`}>
                          {user.role === 'ADMIN' ? 'Admin' : user.role === 'MANAGER' ? 'Yönetici' : 'Sorumlu'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {user.role === 'MANAGER' ? (
                           <div className="flex -space-x-2 overflow-hidden">
                           {user.assignedAreaIds.length > 0 ? (
                             user.assignedAreaIds.map((areaId, idx) => {
                               const area = areas.find(a => a.id === areaId);
                               if(!area) return null;
                               return idx < 3 ? (
                                 <div key={areaId} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600" title={area.name}>
                                   {area.name.charAt(0)}
                                 </div>
                               ) : idx === 3 ? <div key="more" className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-100 flex items-center justify-center text-[10px] text-slate-500">+{user.assignedAreaIds.length - 3}</div> : null;
                             })
                           ) : (
                             <span className="text-slate-300 text-xs">-</span>
                           )}
                         </div>
                        ) : (
                          <span className="text-slate-300 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                           <button onClick={() => triggerEditFromTable(user)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded transition-colors">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                           </button>
                           <button onClick={() => onDeleteUser(user.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {visibleUsers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-500 text-sm">Listelenecek kullanıcı bulunamadı.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
         </div>
      </div>
    </div>
  );
};