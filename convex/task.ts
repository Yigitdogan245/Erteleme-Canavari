// convex/tasks.ts
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const canavarOfkesiGetir = query({
    args: {},
    handler: async (ctx) => {
        const kayit = await ctx.db.query("canavar_durumu").first();
        return kayit ? kayit.ofkeSeviyesi : 0;
    },
});

export const canavarOfkesiGuncelle = mutation({
    args: { ofkeSeviyesi: v.number() },
    handler: async (ctx, args) => {
        const kayit = await ctx.db.query("canavar_durumu").first();
        if (kayit) {
            await ctx.db.patch(kayit._id, { ofkeSeviyesi: args.ofkeSeviyesi });
        } else {
            await ctx.db.insert("canavar_durumu", { ofkeSeviyesi: args.ofkeSeviyesi });
        }

        // Öfke %100 olunca log kaydı al
        if (args.ofkeSeviyesi >= 100) {
            await ctx.db.insert("patlama_kayitlari", {
                patlamaTarihi: Date.now(),
                mesaj: "Canavarın öfkesi %100 sınırına ulaştı!",
            });
        }
    },
});

export const aktifGorevleriGetir = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("aktif_gorevler").collect();
    },
});

export const gecmisGorevleriGetir = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("gecmis_gorevler").collect();
    },
});

export const gorevEkle = mutation({
    args: { baslik: v.string(), bitisTarihi: v.number() },
    handler: async (ctx, args) => {
        await ctx.db.insert("aktif_gorevler", {
            baslik: args.baslik,
            bitisTarihi: args.bitisTarihi,
            tamamlandiMi: false,
            durum: "bekliyor",
        });
    },
});

export const gorevDurumuDegistir = mutation({
    args: { id: v.id("aktif_gorevler"), tamamlandiMi: v.boolean() },
    handler: async (ctx, args) => {
        if (args.tamamlandiMi) {
            const gorev = await ctx.db.get(args.id);
            if (gorev) {
                await ctx.db.insert("gecmis_gorevler", {
                    baslik: gorev.baslik,
                    bitisTarihi: gorev.bitisTarihi,
                    tamamlandiMi: true,
                    durum: "tamamlandi",
                    arsivlenmeTarihi: Date.now()
                });
                await ctx.db.delete(args.id);
            }
        }
    },
});

export const gorevDetayGuncelle = mutation({
    args: { id: v.id("aktif_gorevler"), baslik: v.string(), bitisTarihi: v.number(), durum: v.string() },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.id, {
            baslik: args.baslik,
            bitisTarihi: args.bitisTarihi,
            durum: args.durum
        });
    },
});

export const gecmisGorevSil = mutation({
    args: { id: v.id("gecmis_gorevler") },
    handler: async (ctx, args) => {
        await ctx.db.delete(args.id);
    },
});

export const aktifGorevSil = mutation({
    args: { id: v.id("aktif_gorevler") },
    handler: async (ctx, args) => {
        await ctx.db.delete(args.id);
    },
});