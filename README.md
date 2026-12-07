# 🥙 Bana Bi Döner

Bir döner restoranı için hazırlanmış, animasyonlu ve modern tanıtım/menü sitesi.
Canvas ile çizilen dönen döner sahnesi, GSAP animasyonları, menü ve yorum bölümleri, açık/koyu tema içerir.

## Çalıştırma
```bash
npm install
npm run dev
```
Ardından http://localhost:3000 adresini açın. `/demo` sayfasında ek hero denemesi bulunur.

## Yapı
```
app/                     Sayfalar (Next.js App Router)
components/doner/        Döner sahnesi, canvas renderer, menü
components/site/         Header, hero, menü, yorumlar, tema
lib/menu-data.ts         Menü içeriği
```

**Teknolojiler:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, GSAP
