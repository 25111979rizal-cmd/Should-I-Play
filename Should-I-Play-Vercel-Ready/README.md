# Should I Play?

Website premium untuk menemukan game berdasarkan spesifikasi PC, preferensi,
budget, dan waktu luang. Paket ini sudah disiapkan untuk Next.js dan Vercel.

## Fitur utama

- Katalog 400 game dengan pencarian dan filter lanjutan
- Rekomendasi berdasarkan spesifikasi PC dan preferensi bermain
- Prediksi FPS, tingkat kesulitan, waktu tamat, serta analisis kecocokan
- Halaman detail dengan preview atau tautan video gameplay
- Tier List vertikal dengan tombol untuk memuat lebih banyak game
- Wishlist, recently viewed, perbandingan game, benchmark, dan upcoming games
- Tampilan responsif, animasi GSAP, Lenis smooth scrolling, dan cursor native

## Menjalankan secara lokal

Gunakan Node.js 22.

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Deploy ke Vercel

Petunjuk lengkap tersedia di [VERCEL_DEPLOY.md](./VERCEL_DEPLOY.md).

Tidak diperlukan environment variable atau database untuk menjalankan versi
ini. Data game sudah berada di dalam folder `data`.

