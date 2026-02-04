import { GoogleGenAI } from "@google/genai";
import { Resident, Unit } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Birimdeki kişilere göre ihtiyaç analizi yapar
export const analyzeNeedsWithGemini = async (unit: Unit): Promise<string> => {
  if (!process.env.API_KEY) return "API Anahtarı eksik. İhtiyaç analizi yapılamadı.";

  const residentInfo = unit.residents.map(r => 
    `- ${r.name} (${r.age} yaş, ${r.gender}, ${r.specialNeeds || 'Özel durum yok'})`
  ).join('\n');

  const prompt = `
    Aşağıdaki barınma biriminde (Tipi: ${unit.type}) kalan kişilerin listesi verilmiştir. 
    Bu kişiler için acil ve genel ihtiyaç listesi tahmin et (Örn: Bebek bezi, kadın hijyen paketi, okul seti, kronik ilaç vb.).
    
    Kişiler:
    ${residentInfo}

    Lütfen madde madde, kısa ve öz bir ihtiyaç listesi çıkar. Sadece listeyi döndür.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Analiz oluşturulamadı.";
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return "Yapay zeka servisine ulaşılamadı.";
  }
};

// Test verisi oluşturmak için (Hızlı nüfus girişi simülasyonu)
export const generateSyntheticResidents = async (count: number): Promise<Resident[]> => {
  if (!process.env.API_KEY) return [];

  const prompt = `
    Bana depremzede veri tabanı simülasyonu için ${count} adet rastgele Türk vatandaşı profili üret.
    JSON formatında şu yapıda olsun: 
    [
      { "name": "Ad Soyad", "age": 35, "gender": "Kadın", "education": "Lise", "specialNeeds": "Yok" }
    ]
    Eğitim seçenekleri: Yok, İlkokul, Lise, Üniversite.
    Cinsiyet: Erkek, Kadın.
    Yaş dağılımı gerçekçi olsun (çocuk, yaşlı dahil).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    if (response.text) {
      const data = JSON.parse(response.text);
      return data.map((d: any) => ({ ...d, id: Math.random().toString(36).substr(2, 9) }));
    }
    return [];
  } catch (error) {
    console.error("Synthetic data failed:", error);
    return [];
  }
};