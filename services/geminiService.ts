
import { GoogleGenAI, Type } from "@google/genai";
import { ChecklistItem, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getPerformanceInsights = async (items: ChecklistItem[]) => {
  if (items.length === 0) return "Mulailah mengisi checklist Anda untuk mendapatkan analisa AI.";

  const summary = items.map(item => {
    const totalActive = item.activeDays.filter(Boolean).length;
    const completed = item.completedDays.filter((done, idx) => done && item.activeDays[idx]).length;
    
    return {
      title: item.title,
      category: item.category,
      schedule: item.activeDays.map((a, i) => a ? ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][i] : null).filter(Boolean),
      completionRate: totalActive > 0 ? (completed / totalActive) * 100 : 0
    };
  });

  const prompt = `
    Analisa performa mingguan user berdasarkan data checklist kustom berikut (hanya menghitung hari yang dijadwalkan):
    ${JSON.stringify(summary)}
    
    Tujuan aplikasi: "One Anti-Chaos" - Membantu user tetap disiplin, fokus, dan sehat mental.
    Setiap tugas memiliki jadwal hari tertentu (tidak harus 7 hari).
    Berikan feedback singkat, motivasi, dan saran perbaikan spesifik dalam Bahasa Indonesia. 
    Format output harus ramah, memberikan pujian atas konsistensi, dan teguran lembut jika jadwal yang ditentukan sendiri tidak dipenuhi.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text || "Tidak dapat menghasilkan analisa saat ini.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Gagal terhubung dengan AI. Periksa koneksi internet Anda.";
  }
};
