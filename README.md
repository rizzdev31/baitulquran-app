<p align="center">
  <img src="./logo.svg" width="180" alt="Logo Baitul Quran Indonesia">
</p>

<h1 align="center">Baitul Quran Indonesia</h1>

<p align="center">
  Demo donasi untuk program kemanusiaan, ibadah, dan pendidikan santri.<br>
  <a href="https://baitulqurandemo.rizzdev31.my.id"><strong>Buka demo</strong></a> ·
  <a href="#menjalankan-di-komputer-lokal">Jalankan lokal</a> ·
  <a href="#kontrak-api">Lihat API</a>
</p>

![Pratinjau beranda Baitul Quran Indonesia dengan pilihan donasi dan pilar program](./src/assets/beranda-baitul-quran.jpg)

## Dari pilihan program hingga struk donasi

Donatur dapat mencoba enam program, mulai dari **Pray for Padang** dan **Zakat untuk Wilayah Bencana** hingga **Bayar Fidyah**, **Wakaf Produktif**, **Tabungan Qurban Pelosok Negeri**, dan **Donasi Rutin Beasiswa Santri Tahfidz**. Seluruh pembayaran di demo menggunakan **Xendit Test Mode**.

1. **Pilih program** untuk melihat target, dana terkumpul, dan doa donatur.
2. **Isi donasi** mulai dari Rp10.000. Donatur dapat menyertakan doa dan memilih tampil sebagai *Hamba Allah*.
3. **Simulasikan pembayaran** di halaman checkout Xendit, lalu buka struk untuk melihat status transaksi.
4. **Lihat progres program** setelah webhook pembayaran diterima. Satu transaksi terbayar menambah saldo satu kali, termasuk saat Xendit mengirim ulang event yang sama.

Antarmuka dibangun dengan Next.js, React, TypeScript, dan Tailwind CSS. SQLite menyimpan transaksi, progres setiap program, dan riwayat pembayaran.

## Menjalankan di komputer lokal

Siapkan Git, Node.js **22 atau 24**, dan npm. Jalankan dari terminal:

```sh
git clone https://github.com/rizzdev31/baitulquran-app.git
cd baitulquran-app
cp .env.example .env
npm ci
npm run dev
```

Buka [beranda lokal](http://localhost:3000). SQLite membuat database saat pertama kali dipakai. Di PowerShell, gunakan `Copy-Item .env.example .env` untuk menyalin konfigurasi. Jika paket SQLite perlu dikompilasi di Windows, gunakan npm bawaan Node.js serta siapkan Python dan Visual Studio Build Tools dengan C++.

### Mengaktifkan checkout simulasi

Isi konfigurasi berikut di `.env`, lalu mulai ulang aplikasi. Untuk melihat halaman program saja, konfigurasi Xendit boleh dikosongkan.

| Variabel | Kegunaan |
| --- | --- |
| `XENDIT_SECRET_KEY` | Key Xendit Test Mode berawalan `xnd_development_` dengan izin membuat invoice. |
| `XENDIT_WEBHOOK_TOKEN` | Token verifikasi callback dari akun Xendit yang sama. |
| `APP_URL` | Alamat dasar untuk tautan kembali ke struk. Gunakan URL HTTPS publik untuk uji melalui tunnel atau deployment. |
| `DATABASE_URL` | Lokasi SQLite, dengan nilai bawaan `file:./data/donasi.db`. |
| `DEMO_RESET_KEY` | Kunci opsional untuk mengaktifkan reset transaksi demo. |

Arahkan webhook Invoice Xendit untuk pembayaran berhasil dan kedaluwarsa ke `https://<domain-demo>/api/webhooks/xendit`. Setelah simulasi pembayaran, buka struk dan periksa perubahan status dari `PENDING` menjadi `PAID`.

## Docker Compose di Proxmox LXC

1. Siapkan LXC Ubuntu 24.04 dan Docker Compose, lalu aktifkan `nesting` serta `keyctl` untuk LXC unprivileged sesuai PRD.
2. Salin `.env.example` ke `.env`, isi key Xendit Test Mode, token webhook, dan `APP_URL` dengan URL HTTPS demo. Simpan `DATABASE_URL` sebagai `file:./data/donasi.db` supaya transaksi bertahan saat container diganti.
3. Jalankan perintah berikut dari direktori hasil clone **di dalam LXC**. Siapkan direktori `data` untuk user UID/GID 1000 yang dipakai container.

   ```sh
   sudo install -d -m 0750 -o 1000 -g 1000 data
   docker compose up --build -d
   docker compose ps
   curl -fsS http://127.0.0.1:3000/api/campaign
   ```

4. Untuk Nginx Proxy Manager di mesin lain, isi `APP_BIND_ADDRESS` di `.env` dengan IPv4 LAN LXC, lalu jalankan `docker compose up -d --wait`. Pilih skema `http`, IP tersebut sebagai **Forward Hostname / IP**, dan `APP_PORT` (default `3000`) sebagai **Forward Port**. Uji `/api/campaign` melalui IP LAN dan hostname HTTPS. Setelah hostname siap, tetapkan `APP_URL=https://<hostname-demo>` di `.env` dan jalankan kembali perintah Compose tadi agar tautan pengembalian checkout memakai hostname publik. Untuk proxy atau Cloudflare Tunnel yang berjalan langsung di host LXC, gunakan bind default `127.0.0.1`. Dari network Compose yang sama, gunakan `http://demo-donasi:3000`.
5. Di dashboard Xendit Test Mode, beri key izin Invoice/Money-In Write. Arahkan webhook Payment Link untuk event invoice dibayar dan kedaluwarsa ke `https://<domain-demo>/api/webhooks/xendit`. Gunakan token verifikasi yang diatur di `.env`. Xendit menyebut `/v2/invoices` sebagai Payment Link lama. [Kontrol integrasi Xendit](https://docs.xendit.co/docs/payments-integration-setup) · [Dokumentasi Invoice v2](https://docs.xendit.co/docs/migrate-to-payment-session)
6. Pastikan permintaan `POST /api/webhooks/xendit` dari Xendit sampai ke aplikasi. Jika Super Bot Fight Mode memblokir callback, scope WAF Skip ke hostname demo, path webhook, dan metode `POST`. Untuk Bot Fight Mode biasa, opsi Skip per path tidak tersedia. Kelola pengaturan zona bila fitur tersebut memblokir webhook. [Dokumentasi Cloudflare Bot Fight Mode](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/)

## Kontrak API

| Metode | Rute | Keterangan |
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
