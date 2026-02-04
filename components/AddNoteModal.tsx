import React, { useState, useEffect, useRef } from 'react';
import { Button } from './Button';
import { Input } from './Input';
import { Unit, ShelterType, Resident, User, Role } from '../types';
import { generateSyntheticResidents, analyzeNeedsWithGemini } from '../services/geminiService';

interface UnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (unit: Unit) => void;
  initialUnit?: Unit | null;
  areaId: string;
  unitManagers: User[]; // List of available unit managers
  onCreateUser: (username: string, role: Role, assignedAreaIds: string[]) => { success: boolean, error?: string, newUser?: User };
}

export const UnitModal: React.FC<UnitModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  initialUnit, 
  areaId,
  unitManagers,
  onCreateUser 
}) => {
  // Unit State
  const [name, setName] = useState('');
  const [type, setType] = useState<ShelterType>('TENT');
  const [capacity, setCapacity] = useState(5);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [managerId, setManagerId] = useState<string>('');
  
  // New Manager Creation State
  const [isAddingManager, setIsAddingManager] = useState(false);
  const [newManagerUsername, setNewManagerUsername] = useState('');
  const [managerError, setManagerError] = useState<string | null>(null);

  // Searchable Dropdown State
  const [managerSearchQuery, setManagerSearchQuery] = useState('');
  const [isManagerDropdownOpen, setIsManagerDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // AI State
  const [isGenerating, setIsGenerating] = useState(false);
  const [needsAnalysis, setNeedsAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Resident Form State (Mini form inside modal)
  const [newResidentName, setNewResidentName] = useState('');
  const [newResidentAge, setNewResidentAge] = useState('');
  const [newResidentGender, setNewResidentGender] = useState<'Erkek' | 'Kadın'>('Kadın');
  const [newResidentEdu, setNewResidentEdu] = useState<Resident['education']>('İlkokul');

  useEffect(() => {
    if (initialUnit) {
      setName(initialUnit.name);
      setType(initialUnit.type);
      setCapacity(initialUnit.capacity);
      setResidents(initialUnit.residents);
      setNeedsAnalysis(initialUnit.notes || '');
      setManagerId(initialUnit.managerId || '');
    } else {
      resetForm();
    }
  }, [initialUnit, isOpen]);

  // Sync search query with selected manager ID
  useEffect(() => {
    if (managerId) {
      const selectedManager = unitManagers.find(u => u.id === managerId);
      if (selectedManager) {
        setManagerSearchQuery(selectedManager.username);
      }
    } else {
      setManagerSearchQuery('');
    }
  }, [managerId, unitManagers]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsManagerDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const resetForm = () => {
    setName('');
    setType('TENT');
    setCapacity(5);
    setResidents([]);
    setNeedsAnalysis('');
    setManagerId('');
    setManagerSearchQuery('');
    setNewResidentName('');
    setNewResidentAge('');
    setIsAddingManager(false);
    setManagerError(null);
  };

  const handleAddResident = () => {
    if (!newResidentName || !newResidentAge) return;
    const newResident: Resident = {
      id: Math.random().toString(36).substr(2, 9),
      name: newResidentName,
      age: parseInt(newResidentAge),
      gender: newResidentGender,
      education: newResidentEdu
    };
    setResidents([...residents, newResident]);
    setNewResidentName('');
    setNewResidentAge('');
  };

  const handleRemoveResident = (id: string) => {
    setResidents(residents.filter(r => r.id !== id));
  };

  const handleSave = () => {
    if (!name) return;
    const unit: Unit = {
      id: initialUnit?.id || Math.random().toString(36).substr(2, 9),
      areaId,
      name,
      type,
      capacity,
      residents,
      notes: needsAnalysis,
      managerId: managerId || undefined
    };
    onSave(unit);
    onClose();
  };

  const handleCreateManager = () => {
    if (!newManagerUsername) return;
    
    // Attempt to create user (Role is fixed to UNIT_MANAGER for this context)
    const result = onCreateUser(newManagerUsername, 'UNIT_MANAGER', []);
    
    if (result.success && result.newUser) {
      // User created successfully
      setManagerId(result.newUser.id); // Auto-select the new user
      setManagerSearchQuery(result.newUser.username);
      setIsAddingManager(false); // Close mini form
      setNewManagerUsername('');
      setManagerError(null);
    } else {
      // Show error
      setManagerError(result.error || "Kullanıcı oluşturulamadı.");
    }
  };

  const handleGenerateData = async () => {
    setIsGenerating(true);
    const count = capacity - residents.length;
    if (count <= 0) {
      alert("Kapasite dolu.");
      setIsGenerating(false);
      return;
    }
    const syntheticResidents = await generateSyntheticResidents(Math.min(count, 5)); // Max 5 at a time
    setResidents([...residents, ...syntheticResidents]);
    setIsGenerating(false);
  };

  const handleAnalyzeNeeds = async () => {
    if (residents.length === 0) return;
    setIsAnalyzing(true);
    // Temporary unit object for analysis
    const tempUnit: Unit = { id: 'temp', areaId, name, type, capacity, residents };
    const analysis = await analyzeNeedsWithGemini(tempUnit);
    setNeedsAnalysis(analysis);
    setIsAnalyzing(false);
  };

  // Filter managers based on search
  const filteredManagers = unitManagers.filter(u => 
    u.username.toLowerCase().includes(managerSearchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4 text-center sm:p-0">
        <div className="fixed inset-0 bg-slate-900/60 transition-opacity backdrop-blur-sm" onClick={onClose} />

        <div className="relative transform rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-2xl max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="bg-slate-50 px-4 py-4 border-b border-slate-200 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900">
              {initialUnit ? 'Birimi Düzenle' : 'Yeni Barınma Birimi Ekle'}
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="p-6 overflow-y-auto overflow-x-hidden min-h-[300px]">
            {/* Unit Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div className="sm:col-span-2">
                <Input label="Birim Adı / No" placeholder="Örn: Çadır A-45" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Tip</label>
                 <select value={type} onChange={(e) => setType(e.target.value as ShelterType)} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-red-500">
                   <option value="TENT">⛺ Çadır</option>
                   <option value="CONTAINER">🏠 Konteyner</option>
                 </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kapasite</label>
                <input type="number" value={capacity} onChange={e => setCapacity(parseInt(e.target.value))} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-red-500" />
              </div>
              
              {/* Unit Manager Selection / Creation Logic */}
              <div className="sm:col-span-2 relative" ref={dropdownRef}>
                 <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-medium text-slate-700">Birim Sorumlusu (Opsiyonel)</label>
                    {!isAddingManager && (
                      <button 
                        onClick={() => setIsAddingManager(true)}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                      >
                        + Yeni Kişi Ekle
                      </button>
                    )}
                 </div>
                 
                 {isAddingManager ? (
                   <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div className="flex gap-2">
                        <Input 
                          placeholder="Yeni sorumlu kullanıcı adı" 
                          value={newManagerUsername} 
                          onChange={(e) => { setNewManagerUsername(e.target.value); setManagerError(null); }} 
                          className="text-sm"
                        />
                        <Button onClick={handleCreateManager} disabled={!newManagerUsername} className="py-2 px-3 text-xs whitespace-nowrap">
                          Ekle
                        </Button>
                        <Button variant="secondary" onClick={() => { setIsAddingManager(false); setManagerError(null); }} className="py-2 px-3 text-xs">
                          İptal
                        </Button>
                      </div>
                      {managerError && (
                        <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100 whitespace-pre-wrap">
                          {managerError}
                        </div>
                      )}
                   </div>
                 ) : (
                   <div className="relative">
                      <div className="relative">
                        <input
                          type="text"
                          className="w-full px-3 py-2 pl-9 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 cursor-text"
                          placeholder="İsim ile sorumlu ara..."
                          value={managerSearchQuery}
                          onChange={(e) => {
                            setManagerSearchQuery(e.target.value);
                            setManagerId(''); // Reset selection when typing
                            setIsManagerDropdownOpen(true);
                          }}
                          onFocus={() => setIsManagerDropdownOpen(true)}
                        />
                        <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        {managerId && (
                           <button 
                             onClick={() => { setManagerId(''); setManagerSearchQuery(''); }}
                             className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
                             title="Seçimi Temizle"
                           >
                             <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                           </button>
                        )}
                      </div>

                      {isManagerDropdownOpen && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                          {filteredManagers.length > 0 ? (
                            <ul className="py-1">
                              {filteredManagers.map(u => (
                                <li 
                                  key={u.id} 
                                  onClick={() => {
                                    setManagerId(u.id);
                                    setManagerSearchQuery(u.username);
                                    setIsManagerDropdownOpen(false);
                                  }}
                                  className="px-3 py-2 hover:bg-indigo-50 cursor-pointer text-sm text-slate-700 flex items-center justify-between group"
                                >
                                  <span>{u.username}</span>
                                  {managerId === u.id && (
                                    <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                  )}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="px-3 py-3 text-sm text-slate-500 text-center">
                              "{managerSearchQuery}" için sonuç bulunamadı.
                              <br/>
                              <button onClick={() => setIsAddingManager(true)} className="text-indigo-600 font-semibold hover:underline mt-1">
                                + Yeni Kişi Olarak Ekle
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                   </div>
                 )}
              </div>
            </div>

            {/* Residents Section */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-semibold text-slate-900">Afetzede Listesi ({residents.length}/{capacity})</h4>
                <button 
                  onClick={handleGenerateData} 
                  disabled={isGenerating || residents.length >= capacity}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
                >
                  {isGenerating ? 'Üretiliyor...' : '✨ AI ile Rastgele Doldur'}
                </button>
              </div>

              {/* Add Resident Mini Form */}
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4 flex flex-wrap gap-2 items-end">
                <div className="flex-1 min-w-[120px]">
                  <input placeholder="Ad Soyad" className="w-full px-2 py-1.5 text-sm border rounded" value={newResidentName} onChange={e => setNewResidentName(e.target.value)} />
                </div>
                <div className="w-16">
                   <input type="number" placeholder="Yaş" className="w-full px-2 py-1.5 text-sm border rounded" value={newResidentAge} onChange={e => setNewResidentAge(e.target.value)} />
                </div>
                <div className="w-24">
                  <select className="w-full px-2 py-1.5 text-sm border rounded" value={newResidentGender} onChange={e => setNewResidentGender(e.target.value as any)}>
                    <option value="Kadın">Kadın</option>
                    <option value="Erkek">Erkek</option>
                  </select>
                </div>
                <div className="w-28">
                  <select className="w-full px-2 py-1.5 text-sm border rounded" value={newResidentEdu} onChange={e => setNewResidentEdu(e.target.value as any)}>
                    <option value="Yok">Okul Yok</option>
                    <option value="İlkokul">İlkokul</option>
                    <option value="Lise">Lise</option>
                    <option value="Üniversite">Üniversite</option>
                  </select>
                </div>
                <Button onClick={handleAddResident} disabled={!newResidentName} variant="secondary" className="py-1.5 px-3 text-sm h-[34px]">Ekle</Button>
              </div>

              {/* Resident List */}
              <div className="space-y-2 max-h-40 overflow-y-auto mb-6">
                {residents.map((r, idx) => (
                  <div key={r.id || idx} className="flex justify-between items-center bg-white border border-slate-100 p-2 rounded shadow-sm">
                    <div className="flex items-center gap-2">
                       <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">{idx+1}</span>
                       <span className="text-sm font-medium text-slate-800">{r.name}</span>
                       <span className="text-xs text-slate-500">({r.age}, {r.gender}, {r.education})</span>
                    </div>
                    <button onClick={() => handleRemoveResident(r.id)} className="text-red-500 hover:text-red-700 p-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                ))}
                {residents.length === 0 && <p className="text-sm text-slate-400 text-center py-2">Henüz kayıtlı kişi yok.</p>}
              </div>
            </div>

            {/* AI Analysis Section */}
            <div className="border-t border-slate-200 pt-6">
               <div className="flex justify-between items-center mb-2">
                 <h4 className="font-semibold text-slate-900">İhtiyaç & Durum Notları</h4>
                 <button 
                  onClick={handleAnalyzeNeeds} 
                  disabled={isAnalyzing || residents.length === 0}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
                >
                  {isAnalyzing ? 'Analiz ediliyor...' : '🔍 AI ile İhtiyaçları Analiz Et'}
                </button>
               </div>
               <textarea 
                  className="w-full border border-slate-300 rounded-lg p-3 text-sm h-24 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Manuel notlar veya AI analizi buraya gelecek..."
                  value={needsAnalysis}
                  onChange={(e) => setNeedsAnalysis(e.target.value)}
               />
            </div>

          </div>
          
          <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 sm:flex sm:flex-row-reverse">
            <Button onClick={handleSave} disabled={!name}>
              {initialUnit ? 'Güncelle' : 'Kaydet'}
            </Button>
            <Button variant="secondary" onClick={onClose} className="mt-3 sm:mt-0 sm:mr-3">
              İptal
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};