// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // Aktif Görevler Tablosu
    aktif_gorevler: defineTable({
        baslik: v.string(),
        bitisTarihi: v.number(),
        tamamlandiMi: v.boolean(),
        durum: v.string(), // 'bekliyor' veya 'ertelendi'
    }),

    // Geçmiş Görevler Tablosu
    gecmis_gorevler: defineTable({
        baslik: v.string(),
        bitisTarihi: v.number(),
        tamamlandiMi: v.boolean(),
        durum: v.string(), // 'tamamlandi'
        arsivlenmeTarihi: v.number(),
    }),

    // Canavarın Öfke Durumu Tablosu
    canavar_durumu: defineTable({
        ofkeSeviyesi: v.number(),
    }),

    // %100 Öfke Patlama Kayıtları Tablosu
    patlama_kayitlari: defineTable({
        patlamaTarihi: v.number(),
        mesaj: v.string(),
    }),
});