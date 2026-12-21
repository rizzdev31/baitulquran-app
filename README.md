# Demo Donasi Baitul Quran Indonesia

Enam program dapat menerima transaksi demo melalui Xendit Test Mode. Database SQLite dibuat otomatis saat dipakai pertama kali. Saldo, jumlah donatur, dan riwayat dihitung dari transaksi demo yang terkonfirmasi. Pilihan Aamiin berlaku selama halaman dibuka.

## Menjalankan di komputer lokal

Gunakan Node.js 22 atau 24. Jika paket SQLite perlu dikompilasi di Windows, gunakan npm yang dibundel bersama Node.js dan pastikan Python serta Visual Studio Build Tools dengan C++ tersedia.

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

Buka `http://localhost:3000`. Agar checkout aktif, isi `XENDIT_SECRET_KEY` dengan key Test Mode `xnd_development_…` dan isi `XENDIT_WEBHOOK_TOKEN` dari akun yang sama. Isi `DEMO_RESET_KEY` dengan nilai rahasia tersendiri jika ingin mengaktifkan reset. Tambahkan `APP_URL` yang bisa dijangkau publik ketika menguji alur redirect dan webhook melalui tunnel.

## Docker Compose di Proxmox LXC

Status pengujian terakhir dan urutan verifikasi di LXC tersedia di [catatan sesi](data/CATATAN_SESI.md).

1. Siapkan LXC Ubuntu 24.04 dan Docker Compose, lalu aktifkan `nesting` serta `keyctl` untuk LXC unprivileged sesuai PRD.
2. Salin `.env.example` ke `.env`, isi key Xendit Test Mode, token webhook, dan `APP_URL` dengan URL HTTPS demo. Simpan `DATABASE_URL` sebagai `file:./data/donasi.db` supaya transaksi bertahan saat container diganti.
3. Jalankan perintah berikut dari direktori hasil clone **di dalam LXC**. Siapkan direktori `data` untuk user UID/GID 1000 yang dipakai container.

   ```sh
   sudo install -d -m 0750 -o 1000 -g 1000 data
   docker compose up --build -d
   docker compose ps
   curl -fsS http://127.0.0.1:3000/api/campaign
   ```

4. Arahkan hostname publik Cloudflare Tunnel ke `http://127.0.0.1:3000` jika `cloudflared` berjalan di host LXC. Jika `cloudflared` berada di network Compose yang sama, arahkan ke `http://demo-donasi:3000`.
5. Di dashboard Xendit Test Mode, beri key izin Invoice/Money-In Write. Arahkan webhook Payment Link untuk event invoice dibayar dan kedaluwarsa ke `https://<domain-demo>/api/webhooks/xendit`. Gunakan token verifikasi yang diatur di `.env`. Xendit menyebut `/v2/invoices` sebagai Payment Link lama. [Kontrol integrasi Xendit](https://docs.xendit.co/docs/payments-integration-setup) · [Dokumentasi Invoice v2](https://docs.xendit.co/docs/migrate-to-payment-session)
6. Pastikan permintaan `POST /api/webhooks/xendit` dari Xendit sampai ke aplikasi. Jika Super Bot Fight Mode memblokir callback, scope WAF Skip ke hostname demo, path webhook, dan metode `POST`. Untuk Bot Fight Mode biasa, opsi Skip per path tidak tersedia. Kelola pengaturan zona bila fitur tersebut memblokir webhook. [Dokumentasi Cloudflare Bot Fight Mode](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/)

## Kontrak API

| Method | Route | Keterangan |
| --- | --- | --- |
| GET | `/api/campaign?slug=pray-for-padang` | Target, saldo, dan jumlah transaksi terbayar. Tanpa `slug`, tampilkan Pray for Padang. |
| GET | `/api/donations?limit=10&slug=pray-for-padang` | Donasi terbayar terbaru. Tanpa `slug`, tampilkan semua program. `limit` menerima 1–100. |
| POST | `/api/donations` | Kirim `amount`, `donor_name`, `is_anonymous`, `donor_email` atau `donor_phone`, `message` opsional, dan `campaign_slug` opsional. Respons `201` berisi `external_id`, `invoice_url`, dan `status`. |
| GET | `/api/donations/{externalId}` | Status dan detail struk, tanpa kontak donatur. Nama anonim tampil sebagai Hamba Allah. |
| POST | `/api/webhooks/xendit` | Verifikasi header `x-callback-token`, rekam payload, dan proses `PAID` atau `EXPIRED`. |
| POST | `/api/demo/reset` | Header `x-demo-key` wajib. Menghapus transaksi dan log webhook serta mengosongkan saldo semua program. |

## Verifikasi

```sh
npm run typecheck
npm run build
npm test
```

Tes integrasi menjalankan build standalone dengan SQLite sementara dan respons Invoice v2 sintetis. Untuk uji Xendit Test Mode, buat transaksi dari halaman kampanye, klik **Simulate Payment** di checkout Xendit, lalu periksa struk `PAID`, progres, dan riwayat donasi. Kirim ulang webhook dari dashboard untuk memastikan saldo tetap sama. Uji tautan kedaluwarsa dengan event `EXPIRED`. Reset demo hanya membersihkan database lokal. Invoice lama yang sudah dibuat di Xendit tetap berlaku hingga kedaluwarsa di sisi Xendit.
