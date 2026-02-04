export type Role = 'ADMIN' | 'MANAGER' | 'UNIT_MANAGER';
export type ShelterType = 'TENT' | 'CONTAINER';

export interface Resident {
  id: string;
  name: string;
  age: number;
  gender: 'Erkek' | 'Kadın';
  education: 'Yok' | 'İlkokul' | 'Lise' | 'Üniversite';
  specialNeeds?: string; // Kronik hastalık vs.
}

export interface Unit {
  id: string;
  areaId: string; // Hangi kente ait olduğu
  name: string; // Örn: A-12 Blok veya Çadır 45
  type: ShelterType;
  capacity: number;
  residents: Resident[];
  notes?: string;
  managerId?: string; // Bu çadırdan/birimden sorumlu tekil kişi (UNIT_MANAGER)
}

export interface Area {
  id: string;
  name: string; // Örn: Liman Konteyner Kent
  type: ShelterType; // Genel ağırlıklı tip
  location?: string; // Açık adres veya konum tarifi
  targetCapacity?: number; // Planlanan toplam çadır/konteyner sayısı
  managerName?: string; // Bölge genel sorumlusu (Opsiyonel)
}

export interface User {
  id: string;
  username: string;
  role: Role;
  assignedAreaIds: string[]; // Birden fazla alan ID'si tutabilir (MANAGER için)
}

// İstatistikler için yardımcı tipler
export interface AreaStats {
  totalUnits: number;
  totalCapacity: number;
  totalPopulation: number;
  occupancyRate: number;
  demographics: {
    children: number; // 0-18
    adults: number;   // 18-65
    elderly: number;  // 65+
    educationBreakdown: Record<string, number>;
  };
}