# Cara memasukkan Should I Play? ke Vercel

## Pilihan paling mudah

1. Ekstrak file ZIP ini.
2. Buat repository baru di GitHub.
3. Unggah seluruh isi folder hasil ekstrak ke repository tersebut.
4. Buka [vercel.com/new](https://vercel.com/new).
5. Pilih repository `should-i-play`.
6. Pastikan **Framework Preset** terbaca sebagai **Next.js**.
7. Biarkan Build Command, Output Directory, dan Environment Variables pada
   pengaturan bawaan.
8. Tekan **Deploy**.

Vercel akan menjalankan `npm run build` secara otomatis.

## Menjalankan dan mengecek di komputer

Pastikan Node.js 22 sudah terpasang, lalu jalankan:

```bash
npm install
npm run dev
```

Website dapat dibuka melalui `http://localhost:3000`.

Untuk mengecek versi produksi sebelum diunggah:

```bash
npm run lint
npm run build
```

## Catatan

- Tidak ada file `.env` yang wajib dibuat.
- Wishlist dan recently viewed tersimpan di browser masing-masing pengguna.
- Harga, link, dan metadata katalog merupakan data statis. Jalankan
  `npm run catalog:sync` hanya ketika ingin memperbarui metadata Steam.

