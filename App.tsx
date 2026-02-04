import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { Login } from './components/Login';
import { Button } from './components/Button';
import { UnitModal } from './components/AddNoteModal'; 
import { UnitTable } from './components/UnitTable';
import { AreaSelector } from './components/AreaSelector';
import { UserManagement } from './components/UserManagement';
import { User, Area, Unit, Role, ShelterType } from './types';

// Mock Data Initialization
const INITIAL_AREAS: Area[] = [
  { 
    id: 'a1', 
    name: 'Merkez Çadırkent', 
    type: 'TENT', 
    location: 'Cumhuriyet Mah. Stadyum Yanı, No: 4',
    targetCapacity: 500,
    managerName: 'Ahmet Bey'
  },
  { 
    id: 'a2', 
    name: 'Liman Konteyner Kenti', 
    type: 'CONTAINER', 
    location: 'Liman Yolu Üzeri, 2. km',
    targetCapacity: 200,
    managerName: 'Ayşe Hanım'
  }
];

const INITIAL_USERS: User[] = [
  { id: 'u1', username: 'admin', role: 'ADMIN', assignedAreaIds: [] },
  { id: 'u2', username: 'ahmet_bey', role: 'MANAGER', assignedAreaIds: ['a1', 'a2'] }, 
  { id: 'u3', username: 'ayse_hanim', role: 'MANAGER', assignedAreaIds: ['a2'] },
  { id: 'u4', username: 'salim', role: 'UNIT_MANAGER', assignedAreaIds: [] } // Unit Manager
];

const INITIAL_UNITS: Unit[] = [
  { 
    id: 'un1', areaId: 'a1', name: 'Çadır A-1', type: 'TENT', capacity: 5, 
    residents: [
      { id: 'r1', name: 'Ali Yılmaz', age: 45, gender: 'Erkek', education: 'Lise' },
      { id: 'r2', name: 'Zeynep Yılmaz', age: 42, gender: 'Kadın', education: 'İlkokul' },
      { id: 'r3', name: 'Can Yılmaz', age: 10, gender: 'Erkek', education: 'İlkokul' }
    ],
    managerId: 'u4' // Assigned to Salim
  },
  { 
    id: 'un2', areaId: 'a2', name: 'Konteyner K-12', type: 'CONTAINER', capacity: 4, 
    residents: [
      { id: 'r4', name: 'Mehmet Demir', age: 65, gender: 'Erkek', education: 'Yok' }
    ] 
  }
];

const App: React.FC = () => {
  // Global Data State
  const [user, setUser] = useState<User | null>(null);
  const [areas, setAreas] = useState<Area[]>(INITIAL_AREAS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [units, setUnits] = useState<Unit[]>(INITIAL_UNITS);
  
  // Navigation & View State
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<'AREAS' | 'USERS'>('AREAS');
  const [viewMode, setViewMode] = useState<'GRID' | 'TABLE'>('GRID');
  const [statsTab, setStatsTab] = useState<'ALL' | 'TENT' | 'CONTAINER'>('ALL');
  
  // Modal State
  const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  
  // Admin Creation State
  const [newAreaName, setNewAreaName] = useState('');
  const [newAreaType, setNewAreaType] = useState<ShelterType>('TENT');
  const [newAreaLocation, setNewAreaLocation] = useState('');
  const [newAreaCapacity, setNewAreaCapacity] = useState<string>(''); // String input for number

  useEffect(() => {
    // Load data logic
  }, []);

  const handleLogin = (username: string) => {
    // Case-insensitive check using Turkish locale (handles İ/i, I/ı correctly)
    const existingUser = users.find(u => u.username.toLocaleLowerCase('tr') === username.toLocaleLowerCase('tr'));
    
    if (existingUser) {
      setUser(existingUser);
      
      if (existingUser.role === 'ADMIN') {
        setSelectedAreaId(null);
        setViewMode('TABLE');
      } else if (existingUser.role === 'UNIT_MANAGER') {
        setSelectedAreaId('UNIT_VIEW'); 
        setViewMode('GRID');
      } else {
        if (existingUser.assignedAreaIds.length === 1) {
          setSelectedAreaId(existingUser.assignedAreaIds[0]);
        } else {
          setSelectedAreaId(null);
        }
        setViewMode('GRID');
      }
    } else {
      let role: Role = 'MANAGER';
      if (username.toLocaleLowerCase('tr') === 'admin') role = 'ADMIN';
      
      const tempUser: User = { 
        id: Math.random().toString(), 
        username, 
        role,
        assignedAreaIds: [] 
      };
      setUser(tempUser);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedAreaId(null);
  };

  // --- Actions ---

  const handleSaveUnit = (unit: Unit) => {
    if (editingUnit) {
      setUnits(units.map(u => u.id === unit.id ? unit : u));
    } else {
      setUnits([unit, ...units]);
    }
    setEditingUnit(null);
  };

  const handleDeleteUnit = (id: string) => {
    if (window.confirm("Bu birimi silmek istediğinize emin misiniz?")) {
      setUnits(units.filter(u => u.id !== id));
    }
  };

  const handleCreateArea = () => {
    if (!newAreaName) return;
    const newArea: Area = {
      id: Math.random().toString(36).substr(2, 9),
      name: newAreaName,
      type: newAreaType,
      location: newAreaLocation,
      targetCapacity: newAreaCapacity ? parseInt(newAreaCapacity) : undefined
    };
    setAreas([...areas, newArea]);
    setNewAreaName('');
    setNewAreaLocation('');
    setNewAreaCapacity('');
  };

  // User Management Actions
  // RETURNS: { success: boolean, error?: string, newUser?: User }
  const handleCreateUser = (username: string, role: Role, assignedAreaIds: string[]): { success: boolean, error?: string, newUser?: User } => {
    const existingUser = users.find(u => u.username.toLocaleLowerCase('tr') === username.toLocaleLowerCase('tr'));
    
    if (existingUser) {
      let errorMessage = `"${existingUser.username}" isminde bir kullanıcı sistemde zaten kayıtlı!\n`;
      // errorMessage += `Mevcut Rolü: ${existingUser.role === 'ADMIN' ? 'Sistem Yöneticisi' : existingUser.role === 'MANAGER' ? 'Bölge Yöneticisi' : 'Çadır/Birim Sorumlusu'}\n`;

      if (existingUser.role === 'MANAGER') {
        const assignedAreas = areas.filter(a => existingUser.assignedAreaIds.includes(a.id)).map(a => a.name);
        if (assignedAreas.length > 0) {
          errorMessage += `\nBu kullanıcı Bölge Yöneticisi olarak şu bölgelerden sorumlu:\n- ${assignedAreas.join('\n- ')}`;
        } else {
          errorMessage += `\nBu kullanıcı Bölge Yöneticisi rolünde.`;
        }
      } else if (existingUser.role === 'UNIT_MANAGER') {
        const managedUnits = units.filter(u => u.managerId === existingUser.id);
        if (managedUnits.length > 0) {
          errorMessage += `\nBu kullanıcı şu birimlerde sorumlu görünüyor:\n`;
          managedUnits.forEach(u => {
            const areaName = areas.find(a => a.id === u.areaId)?.name || 'Bilinmeyen Bölge';
            errorMessage += `- ${areaName} > ${u.name}\n`;
          });
          errorMessage += `\nBir birime yeni sorumlu eklemek için önce mevcut görevini sonlandırmalı veya başka bir isim kullanmalısınız.`;
        } else {
          errorMessage += `\nBu kullanıcı zaten "Birim Sorumlusu" olarak kayıtlı ancak henüz bir birim atanmamış. Listeden seçebilirsiniz.`;
        }
      }

      return { success: false, error: errorMessage };
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      role,
      assignedAreaIds
    };
    setUsers([...users, newUser]);
    return { success: true, newUser };
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm("Kullanıcıyı silmek istediğinize emin misiniz?")) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  const handleUpdateUser = (userId: string, role: Role, areaIds: string[]) => {
    setUsers(users.map(u => u.id === userId ? { ...u, role, assignedAreaIds: areaIds } : u));
  };

  // --- Excel Export ---
  const handleExportExcel = () => {
    // Logic adapted to export currently visible units
    const visibleUnits = filteredUnits;
    const fileName = `Rapor.csv`;

    const headers = ['Birim ID', 'Birim Adı', 'Tip', 'Kapasite', 'Doluluk', 'Sorumlu', 'Kişi Listesi', 'Notlar'];

    const csvContent = [
      headers.join(','),
      ...visibleUnits.map(u => {
        const residentList = u.residents.map(r => `${r.name} (${r.age}-${r.gender})`).join('; ');
        const manager = users.find(usr => usr.id === u.managerId)?.username || 'Yok';
        const row = [
          u.id,
          `"${u.name}"`, 
          u.type === 'TENT' ? 'Çadır' : 'Konteyner',
          u.capacity,
          u.residents.length,
          manager,
          `"${residentList}"`,
          `"${u.notes ? u.notes.replace(/"/g, '""') : ''}"`
        ];
        return row.join(',');
      })
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // --- Statistics & Filtering ---
  
  // 1. Units to display in the grid/table list (Drill down)
  const filteredUnits = useMemo(() => {
    if (!user) return [];
    if (user.role === 'UNIT_MANAGER') {
      return units.filter(u => u.managerId === user.id);
    }
    if (selectedAreaId && selectedAreaId !== 'UNIT_VIEW') {
      return units.filter(u => u.areaId === selectedAreaId);
    }
    return []; // No specific area selected => No unit list on main screen
  }, [units, selectedAreaId, user]);

  // 2. Units to use for Statistics Calculation (Active Scope)
  const statsUnits = useMemo(() => {
    if (!user) return [];
    // Unit Manager: Only their units
    if (user.role === 'UNIT_MANAGER') {
      return units.filter(u => u.managerId === user.id);
    }
    // Admin/Manager inside an Area: Only that area's units
    if (selectedAreaId && selectedAreaId !== 'UNIT_VIEW') {
      return units.filter(u => u.areaId === selectedAreaId);
    }
    // Manager on Main Screen: All units in their assigned areas
    if (user.role === 'MANAGER') {
        return units.filter(u => user.assignedAreaIds.includes(u.areaId));
    }
    // Admin on Main Screen: ALL UNITS in the system
    return units;
  }, [units, selectedAreaId, user]);


  const stats = useMemo(() => {
    const calculate = (dataset: Unit[]) => {
        const totalUnits = dataset.length;
        const totalCapacity = dataset.reduce((sum, u) => sum + u.capacity, 0);
        const totalPopulation = dataset.reduce((sum, u) => sum + u.residents.length, 0);
        const occupancyRate = totalCapacity > 0 ? Math.round((totalPopulation / totalCapacity) * 100) : 0;
    
        let children = 0, adults = 0, elderly = 0;
        const edu: Record<string, number> = { 'Yok': 0, 'İlkokul': 0, 'Lise': 0, 'Üniversite': 0 };
    
        dataset.forEach(u => {
          u.residents.forEach(r => {
            if (r.age < 18) children++;
            else if (r.age < 65) adults++;
            else elderly++;
            
            const currentCount = edu[r.education];
            if (typeof currentCount === 'number') {
                edu[r.education] = currentCount + 1;
            }
          });
        });

        return { totalUnits, totalCapacity, totalPopulation, occupancyRate, demographics: { children, adults, elderly, educationBreakdown: edu } };
    };

    return {
        all: calculate(statsUnits),
        tent: calculate(statsUnits.filter(u => u.type === 'TENT')),
        container: calculate(statsUnits.filter(u => u.type === 'CONTAINER'))
    };

  }, [statsUnits]);


  // --- Render Helpers ---

  const renderStatsPanel = () => {
    const currentStats = statsTab === 'ALL' ? stats.all : statsTab === 'TENT' ? stats.tent : stats.container;

    return (
        <div>
           {/* Stats Type Switcher */}
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">Genel Durum Özeti</h2>
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                    onClick={() => setStatsTab('ALL')} 
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${statsTab === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Tümü
                </button>
                <button 
                    onClick={() => setStatsTab('TENT')} 
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${statsTab === 'TENT' ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-orange-600'}`}
                >
                    ⛺ Çadırkent
                </button>
                <button 
                    onClick={() => setStatsTab('CONTAINER')} 
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${statsTab === 'CONTAINER' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-blue-600'}`}
                >
                    🏠 Konteyner
                </button>
              </div>
           </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Total Pop */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-sm text-slate-500 font-semibold uppercase tracking-wide">
                        {statsTab === 'ALL' ? 'Toplam Nüfus' : statsTab === 'TENT' ? 'Çadır Nüfusu' : 'Konteyner Nüfusu'}
                    </p>
                    <p className="text-3xl font-extrabold text-slate-900 mt-1">{currentStats.totalPopulation}</p>
                </div>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                </div>
                </div>
                <div className="flex gap-2 text-xs font-medium text-slate-500">
                <span className="bg-slate-100 px-2 py-1 rounded">👶 {currentStats.demographics.children}</span>
                <span className="bg-slate-100 px-2 py-1 rounded">🧑 {currentStats.demographics.adults}</span>
                <span className="bg-slate-100 px-2 py-1 rounded">👴 {currentStats.demographics.elderly}</span>
                </div>
            </div>

            {/* Occupancy */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-sm text-slate-500 font-semibold uppercase tracking-wide">Doluluk Oranı</p>
                    <p className="text-3xl font-extrabold text-slate-900 mt-1">%{currentStats.occupancyRate}</p>
                </div>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 mt-2">
                <div className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2.5 rounded-full transition-all duration-500 shadow-sm" style={{ width: `${currentStats.occupancyRate}%` }}></div>
                </div>
                <p className="text-xs text-slate-400 mt-2 text-right">Kapasite: {currentStats.totalCapacity}</p>
            </div>

            {/* Total Units */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-sm text-slate-500 font-semibold uppercase tracking-wide">
                        {user?.role === 'UNIT_MANAGER' ? 'Sorumlu Birim' : statsTab === 'ALL' ? 'Toplam Birim' : statsTab === 'TENT' ? 'Toplam Çadır' : 'Toplam Konteyner'}
                    </p>
                    <p className="text-3xl font-extrabold text-slate-900 mt-1">{currentStats.totalUnits}</p>
                </div>
                <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                </div>
                </div>
                <div className="flex items-center gap-2 mt-auto">
                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded">Aktif</span>
                <span className="text-xs text-slate-400">Veri girişi açık</span>
                </div>
            </div>

            {/* Edu Stats */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-md transition-all">
                <p className="text-sm text-slate-500 font-semibold uppercase tracking-wide mb-3">Eğitim Durumu</p>
                <div className="flex gap-1 h-12 items-end">
                {Object.entries(currentStats.demographics.educationBreakdown).map(([key, val]) => {
                    const pct = currentStats.totalPopulation > 0 ? (val / currentStats.totalPopulation) * 100 : 0;
                    return pct > 0 ? (
                    <div key={key} className="bg-indigo-500 hover:bg-indigo-600 transition-colors rounded-t-sm relative group w-full first:rounded-bl-md last:rounded-br-md" style={{ height: `${Math.max(pct, 10)}%`, opacity: 0.5 + (pct/200) }}>
                        <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-10 shadow-lg">
                        {key}: {val}
                        </div>
                    </div>
                    ) : null;
                })}
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 mt-2 uppercase font-medium">
                <span>Yok</span>
                <span>İlk</span>
                <span>Lise</span>
                <span>Üni</span>
                </div>
            </div>
            </div>
        </div>
    );
  };

  const renderUnitCard = (unit: Unit) => {
    const occupancy = unit.residents.length;
    const isFull = occupancy >= unit.capacity;
    const occupancyPct = (occupancy / unit.capacity) * 100;

    return (
      <div key={unit.id} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all group flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm ${unit.type === 'TENT' ? 'bg-orange-50 text-orange-500' : 'bg-blue-50 text-blue-500'}`}>
              {unit.type === 'TENT' ? '⛺' : '🏠'}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 leading-tight">{unit.name}</h3>
              <span className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded border ${unit.type === 'TENT' ? 'bg-orange-50 text-orange-700 border-orange-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                {unit.type === 'TENT' ? 'Çadır' : 'Konteyner'}
              </span>
            </div>
          </div>
          
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={(e) => { e.stopPropagation(); setEditingUnit(unit); setIsUnitModalOpen(true); }}
              className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); handleDeleteUnit(unit.id); }}
              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-3 mb-4 flex-1">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-500">Doluluk</span>
              <span className={`font-bold ${isFull ? 'text-red-600' : 'text-slate-700'}`}>{occupancy} / {unit.capacity}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
               <div 
                 className={`h-full rounded-full transition-all duration-500 ${isFull ? 'bg-red-500' : occupancyPct > 50 ? 'bg-indigo-500' : 'bg-emerald-500'}`} 
                 style={{ width: `${occupancyPct}%` }}
               ></div>
            </div>
          </div>
          
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Kalan Kişiler</p>
            {unit.residents.length > 0 ? (
              <div className="space-y-1">
                {unit.residents.slice(0, 3).map((r, i) => (
                  <div key={i} className="text-xs text-slate-600 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                    {r.name}
                  </div>
                ))}
                {unit.residents.length > 3 && (
                   <div className="text-[10px] text-slate-400 pl-3.5">+ {unit.residents.length - 3} kişi daha</div>
                )}
              </div>
            ) : (
              <div className="text-xs text-slate-400 italic">Henüz kayıt yok.</div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 mt-auto flex justify-between items-center">
           {unit.notes ? (
              <div className="flex items-center gap-1.5 text-indigo-600 text-xs font-medium">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Not Var
              </div>
           ) : <span className="text-xs text-slate-300">Not yok</span>}
           
           <button 
             onClick={() => { setEditingUnit(unit); setIsUnitModalOpen(true); }}
             className="text-xs font-bold text-slate-900 hover:text-indigo-600 transition-colors"
           >
             Detaylar →
           </button>
        </div>
      </div>
    );
  };

  if (!user) {
    return (
       <div className="bg-slate-50 min-h-screen">
         <Login onLogin={handleLogin} />
       </div>
    );
  }

  // --- MANAGER AREA SELECTION SCREEN ---
  if (user.role === 'MANAGER' && !selectedAreaId) {
    const userAreas = areas.filter(a => user.assignedAreaIds.includes(a.id));
    return (
      <div className="min-h-screen bg-slate-50">
        <Header user={user} onLogout={handleLogout} />
        {userAreas.length > 0 ? (
           <AreaSelector 
             areas={userAreas} 
             username={user.username} 
             onSelect={(id) => setSelectedAreaId(id)} 
           />
        ) : (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)]">
             <div className="text-4xl mb-4 text-slate-300">🚫</div>
             <h2 className="text-xl font-bold text-slate-900">Yetkili Bölge Bulunamadı</h2>
             <p className="text-slate-500 mt-2">Lütfen yönetici ile iletişime geçiniz.</p>
          </div>
        )}
      </div>
    );
  }

  const activeArea = selectedAreaId && selectedAreaId !== 'UNIT_VIEW' ? areas.find(a => a.id === selectedAreaId) : null;
  const showAreaSwitchButton = user.role === 'MANAGER' && user.assignedAreaIds.length > 1;
  const unitManagers = users.filter(u => u.role === 'UNIT_MANAGER');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <Header 
        user={user} 
        userArea={activeArea} 
        onLogout={handleLogout} 
        showSwitchButton={showAreaSwitchButton}
        onSwitchArea={() => setSelectedAreaId(null)}
      />
      
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* --- ADMIN PANEL TABS --- */}
        {((user.role === 'ADMIN' && !selectedAreaId) || (user.role === 'MANAGER' && selectedAreaId)) && (
          <div className="mb-8">
             {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                <div className="flex justify-center mb-8">
                  <div className="bg-slate-200/50 p-1.5 rounded-xl inline-flex shadow-inner">
                    <button 
                      onClick={() => setAdminTab('AREAS')}
                      className={`px-6 py-2.5 font-semibold text-sm transition-all rounded-lg flex items-center gap-2 ${adminTab === 'AREAS' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
                    >
                      <span className="text-lg">🏗️</span>
                      {user.role === 'ADMIN' ? 'Bölgeler & İstatistikler' : 'Bölge Yönetimi'}
                    </button>
                    <button 
                      onClick={() => setAdminTab('USERS')}
                      className={`px-6 py-2.5 font-semibold text-sm transition-all rounded-lg flex items-center gap-2 ${adminTab === 'USERS' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
                    >
                      <span className="text-lg">👥</span>
                      {user.role === 'ADMIN' ? 'Yetkili Kişiler' : 'Çadır Sorumlusu Ekle'}
                    </button>
                  </div>
                </div>
             )}

            {/* TAB CONTENT: USERS */}
            {adminTab === 'USERS' && (
               <UserManagement 
                 currentUserRole={user.role}
                 users={users} 
                 areas={areas} 
                 onAddUser={handleCreateUser} 
                 onDeleteUser={handleDeleteUser}
                 onUpdateUser={handleUpdateUser}
               />
            )}
            
            {/* TAB CONTENT: AREAS (For Admin) */}
            {adminTab === 'AREAS' && user.role === 'ADMIN' && !selectedAreaId && (
              <div className="space-y-10">
                 {/* Area Management (Add New) */}
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
                  <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl shadow-sm">🏗️</div>
                    Yeni Bölge Tanımla
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Bölge Adı</label>
                      <input 
                        className="w-full border border-slate-300 px-4 py-2.5 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" 
                        placeholder="Örn: Merkez Çadırkent" 
                        value={newAreaName} 
                        onChange={e => setNewAreaName(e.target.value)} 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Tip</label>
                      <select 
                        className="w-full border border-slate-300 px-4 py-2.5 rounded-xl text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={newAreaType} 
                        onChange={e => setNewAreaType(e.target.value as ShelterType)}
                      >
                        <option value="TENT">⛺ Çadırkent</option>
                        <option value="CONTAINER">🏠 Konteyner Kent</option>
                      </select>
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Konum / Adres</label>
                       <input 
                        className="w-full border border-slate-300 px-4 py-2.5 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" 
                        placeholder="Örn: Cumhuriyet Mah..." 
                        value={newAreaLocation} 
                        onChange={e => setNewAreaLocation(e.target.value)} 
                      />
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Planlanan Kapasite</label>
                       <input 
                        type="number"
                        className="w-full border border-slate-300 px-4 py-2.5 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-shadow" 
                        placeholder="Örn: 500" 
                        value={newAreaCapacity} 
                        onChange={e => setNewAreaCapacity(e.target.value)} 
                      />
                    </div>
                    <Button onClick={handleCreateArea} disabled={!newAreaName} className="w-full h-[42px] px-8 bg-slate-900 hover:bg-slate-800 md:col-span-2 lg:col-span-4 mt-2">Bölge Ekle</Button>
                  </div>

                  <div className="mt-8 border-t border-slate-100 pt-8">
                     <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center justify-between">
                       <span>Mevcut Bölgeler</span>
                       <span className="text-xs font-normal bg-slate-100 px-2 py-1 rounded-full text-slate-500">{areas.length} Kayıt</span>
                     </h3>
                     <div className="overflow-hidden bg-white border border-slate-200 rounded-xl shadow-sm">
                        <div className="max-h-[500px] overflow-y-auto">
                          <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50 sticky top-0 z-10">
                              <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Bölge Adı</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Tip</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Konum</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Kapasite</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">İşlem</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                              {areas.map((area) => (
                                <tr 
                                  key={area.id} 
                                  onClick={() => setSelectedAreaId(area.id)}
                                  className="hover:bg-slate-50 transition-colors cursor-pointer group"
                                >
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg mr-3 shadow-sm ${area.type === 'TENT' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                                        {area.type === 'TENT' ? '⛺' : '🏠'}
                                      </div>
                                      <div className="font-semibold text-sm text-slate-900">{area.name}</div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${area.type === 'TENT' ? 'bg-orange-50 text-orange-700 border-orange-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                                      {area.type === 'TENT' ? 'Çadırkent' : 'Konteyner'}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                                     <div className="text-sm text-slate-500 flex items-center gap-1.5 max-w-[200px] truncate">
                                       {area.location ? (
                                         <>
                                          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                          <span className="truncate">{area.location}</span>
                                         </>
                                       ) : <span className="text-slate-300">-</span>}
                                     </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell text-sm text-slate-600">
                                    {area.targetCapacity ? <span className="font-mono">{area.targetCapacity}</span> : <span className="text-slate-300">-</span>}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                    <div className="text-indigo-600 group-hover:text-indigo-800 font-medium flex items-center justify-end gap-1 transition-colors">
                                      Yönet
                                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                              {areas.length === 0 && (
                                <tr>
                                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500 text-sm">
                                    Henüz kayıtlı bölge yok.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                     </div>
                  </div>
                </div>

                {/* Global Stats Overview */}
                 <div>
                    {renderStatsPanel()}
                 </div>
              </div>
            )}
          </div>
        )}

        {/* --- AREA/UNIT DASHBOARD --- */}
        {(selectedAreaId && adminTab === 'AREAS') && (
           <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             
             {/* Dashboard Header */}
             <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 gap-4 border-b border-slate-200 pb-8">
                <div className="w-full">
                  <div className="flex items-center justify-between lg:justify-start lg:gap-4 mb-3">
                    <div className="flex items-center gap-2">
                      {user.role === 'ADMIN' && (
                        <button onClick={() => setSelectedAreaId(null)} className="text-xs font-bold bg-white border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-lg text-slate-600 transition-colors shadow-sm">
                           ← GERİ DÖN
                        </button>
                      )}
                      {activeArea && (
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide border ${activeArea.type === 'TENT' ? 'bg-orange-50 text-orange-700 border-orange-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                          {activeArea.type === 'TENT' ? 'Çadırkent' : 'Konteyner Kent'}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                    {user.role === 'UNIT_MANAGER' ? `Birim Yönetimi` : activeArea?.name}
                  </h1>

                  {/* Area Details Info Bar */}
                  {activeArea && user.role !== 'UNIT_MANAGER' && (
                    <div className="flex flex-wrap gap-4 text-sm text-slate-600 bg-slate-100 p-3 rounded-xl w-fit">
                       {activeArea.location && (
                         <div className="flex items-center gap-2 px-2">
                            <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            <span className="font-medium">{activeArea.location}</span>
                         </div>
                       )}
                       {activeArea.targetCapacity && (
                         <div className="flex items-center gap-2 px-2 border-l border-slate-300 pl-4">
                            <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                            <span>Hedef Kapasite: <span className="font-bold text-slate-900">{activeArea.targetCapacity}</span> Birim</span>
                         </div>
                       )}
                       {/* Calculate Actual vs Target */}
                       {activeArea.targetCapacity && (
                          <div className="flex items-center gap-2 px-2 border-l border-slate-300 pl-4">
                             <div className="flex items-center gap-1 text-xs">
                               <span className="font-semibold text-slate-500">Kurulum:</span>
                               <span className={`${stats.all.totalUnits >= activeArea.targetCapacity ? 'text-green-600' : 'text-orange-600'} font-bold`}>
                                 %{Math.round((stats.all.totalUnits / activeArea.targetCapacity) * 100)}
                               </span>
                             </div>
                          </div>
                       )}
                    </div>
                  )}

                  {user.role === 'UNIT_MANAGER' && <p className="text-slate-500 mt-1">Sorumluluğunuzdaki birimleri yönetin.</p>}
                </div>
                
                <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto mt-4 lg:mt-0">
                  <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner">
                    <button onClick={() => setViewMode('GRID')} className={`p-2.5 rounded-lg transition-all ${viewMode === 'GRID' ? 'bg-white shadow text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                    </button>
                    <button onClick={() => setViewMode('TABLE')} className={`p-2.5 rounded-lg transition-all ${viewMode === 'TABLE' ? 'bg-white shadow text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                    </button>
                  </div>

                  <Button onClick={handleExportExcel} variant="secondary" className="border-emerald-200 hover:bg-emerald-50 text-emerald-700 h-[46px] rounded-xl px-4">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                      <span className="hidden sm:inline">Excel Raporu</span>
                  </Button>

                  {/* Unit Managers cannot create new units, only Edit */}
                  {user.role !== 'UNIT_MANAGER' && (
                    <Button onClick={() => { setEditingUnit(null); setIsUnitModalOpen(true); }} className="bg-slate-900 hover:bg-slate-800 h-[46px] rounded-xl px-5 shadow-lg shadow-slate-900/20">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      Birim Ekle
                    </Button>
                  )}
                </div>
             </div>

             {/* Stats Cards */}
             {renderStatsPanel()}
             
             {/* Content Area */}
             {stats.all.totalUnits === 0 ? (
               <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                 <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                 </div>
                 <p className="text-lg font-medium text-slate-900">Veri Bulunamadı</p>
                 <p className="text-slate-500 mt-1 max-w-sm text-center">
                   {user.role === 'UNIT_MANAGER' ? 'Size atanmış herhangi bir birim bulunamadı.' : 'Bu bölgede henüz kayıtlı barınma birimi yok.'}
                 </p>
                 {user.role !== 'UNIT_MANAGER' && (
                    <button onClick={() => { setEditingUnit(null); setIsUnitModalOpen(true); }} className="mt-6 text-indigo-600 font-semibold hover:underline">
                      Hemen birim ekleyin
                    </button>
                 )}
               </div>
             ) : (
               <>
                 {viewMode === 'GRID' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {filteredUnits.map(renderUnitCard)}
                    </div>
                 ) : (
                    <UnitTable 
                       units={filteredUnits} 
                       onEdit={(unit) => { setEditingUnit(unit); setIsUnitModalOpen(true); }}
                       onDelete={handleDeleteUnit}
                    />
                 )}
               </>
             )}
           </div>
        )}

      </main>

      {/* Modal */}
      {(selectedAreaId || user.role === 'UNIT_MANAGER') && (
        <UnitModal 
          isOpen={isUnitModalOpen} 
          onClose={() => setIsUnitModalOpen(false)}
          onSave={handleSaveUnit}
          initialUnit={editingUnit}
          areaId={selectedAreaId !== 'UNIT_VIEW' && selectedAreaId ? selectedAreaId : (editingUnit?.areaId || '')}
          unitManagers={unitManagers}
          onCreateUser={handleCreateUser}
        />
      )}
    </div>
  );
};

export default App;