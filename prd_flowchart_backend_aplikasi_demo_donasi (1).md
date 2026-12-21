# Product Requirements Document (PRD), ERD & Flowchart: Aplikasi Demo Donasi

## 1. Ringkasan Proyek (Project Overview)

Dokumen ini merupakan panduan teknis lengkap (*master document*) untuk membangun backend **Aplikasi Demo Donasi** yang terintegrasi dengan frontend Next.js + TypeScript (termasuk komponen SVG dan resource UI yang telah disiapkan). Aplikasi ini mensimulasikan alur donasi *end-to-end* menggunakan **Xendit Invoice API (Test Mode / Quick Setup)** dan dideploy menggunakan **Docker Compose di Proxmox LXC**.

### Target Infrastruktur & Tech Stack
* **Frontend:** Next.js (App Router) + TypeScript + Komponen SVG & Resource UI *(sudah tersedia)*
* **Backend:** Next.js API Route Handlers (`app/api/...`) + TypeScript + `zod` (validasi)
* **Payment Gateway:** Xendit Invoice API v2 (Test Mode, REST `fetch` tanpa SDK berat)
* **Database:** SQLite (`better-sqlite3`, 1-container ringan) atau MySQL (`mysql2`)
* **Deployment:** Docker Compose (`output: "standalone"`) di Proxmox LXC + Cloudflare Tunnel (HTTPS)

---

## 2. Ruang Lingkup (Scope)

### In-Scope (Fokus Demo)
1. **API Statistik Kampanye:** Menyediakan data target donasi, total dana terkumpul, dan jumlah donatur untuk *progress bar* di landing page.
2. **API Pembuatan Donasi:** Validasi input form, penyimpanan transaksi (`PENDING`), dan pembuatan link checkout Xendit.
3. **Webhook Handler Xendit:** Menerima notifikasi pembayaran (`PAID` / `EXPIRED`), memverifikasi `x-callback-token`, dan memperbarui saldo kampanye secara otomatis (*idempotent*).
4. **Live Feed Donatur:** Menyediakan daftar donatur terbaru yang berstatus `PAID` beserta pesan doanya.
5. **Cek Status Transaksi:** Menyediakan detail struk untuk halaman `/donasi/sukses` dan `/donasi/gagal`.
6. **Reset Data Demo:** Endpoint khusus (dilindungi header rahasia) untuk membersihkan data uji coba sebelum presentasi.

### Out-of-Scope
* Autentikasi/login donatur dan manajemen multi-admin kompleks.
* Pencairan dana (*disbursement*) dan rekonsiliasi perbankan riil.
* Notifikasi email/WhatsApp otomatis (opsional untuk fase lanjutan).

---

## 3. Integrasi Frontend (Komponen SVG & Resource UI)

Karena aset frontend, komponen SVG, dan resource tampilan sudah disiapkan, backend bertugas menyuplai data yang langsung dipetakan ke komponen UI berikut:

| Komponen Frontend & Aset SVG | Kebutuhan Data dari Backend | State UI yang Didukung |
| :--- | :--- | :--- |
| **Hero & Progress Bar Kampanye** (SVG ilustrasi/ikon target) | `GET /api/campaign` (`target_amount`, `current_amount`, `total_donors`) | Loading skeleton, persentase progres otomatis (`current / target * 100%`). |
| **Form Donasi** (Pilihan nominal cepat + input custom + checkbox anonim) | `POST /api/donations` | Validasi error (`400`), tombol loading saat generate invoice, auto-redirect ke `invoice_url`. |
| **Daftar Donatur / Live Feed** (Avatar SVG / ikon doa) | `GET /api/donations?limit=10` | Empty state (belum ada donatur), tampilan nama `"Hamba Allah"` jika `is_anonymous: true`. |
| **Halaman Status `/donasi/sukses` & `/donasi/gagal`** (SVG centang sukses, jam pasir pending, silang gagal) | `GET /api/donations/[externalId]` | State `PENDING` (menampilkan SVG loading + *short polling*), state `PAID` (SVG sukses + detail struk), state `EXPIRED`/`FAILED` (SVG gagal + tombol coba lagi). |

> **Catatan Aset SVG:** Pastikan semua komponen SVG di frontend menggunakan `currentColor` atau props ukuran agar konsisten saat dirender di berbagai state (terutama ikon status `PENDING`, `PAID`, dan `EXPIRED` pada halaman struk).

---

## 4. Functional & Non-Functional Requirements

### Functional Requirements (FR)
| ID | Fitur | Deskripsi Kebutuhan | Kriteria Keberhasilan (Acceptance Criteria) |
| :--- | :--- | :--- | :--- |
| **FR-01** | Data Kampanye | Menyediakan info target dan progres donasi. | `GET /api/campaign` mengembalikan `target_amount`, `current_amount`, dan `total_donors` secara akurat. |
| **FR-02** | Buat Donasi & Invoice | Memproses form donasi dan generate Xendit Invoice. | Validasi minimal Rp10.000, simpan status `PENDING`, dan mengembalikan `invoice_url` dari Xendit. |
| **FR-03** | Verifikasi Webhook | Menerima callback status bayar dari Xendit. | Hanya memproses request dengan header `x-callback-token` valid; selain itu balas `401 Unauthorized`. |
| **FR-04** | Update Saldo & Idempotency | Memperbarui status `PAID` dan menambah saldo. | Jika webhook `PAID` dikirim berulang untuk `external_id` yang sama, saldo hanya bertambah **satu kali**. |
| **FR-05** | Daftar Donatur | Menampilkan riwayat donatur yang sudah bayar. | Hanya menampilkan status `PAID`. Jika `is_anonymous = true`, nama tampil sebagai `"Hamba Allah"`. |
| **FR-06** | Cek Status Struk | Menampilkan hasil transaksi di halaman redirect. | `GET /api/donations/[externalId]` mengembalikan status terkini (`PENDING`/`PAID`/`EXPIRED`). |

### Non-Functional Requirements (NFR)
* **Keamanan API Key:** `XENDIT_SECRET_KEY` dan `XENDIT_WEBHOOK_TOKEN` hanya diakses di sisi server (`.env`), tanpa prefix `NEXT_PUBLIC_`.
* **Efisiensi Container:** Build Next.js wajib menggunakan `output: "standalone"` agar hemat RAM di Proxmox LXC (1–2 GB RAM).
* **Reliabilitas Webhook:** Endpoint webhook merespons HTTP `200 OK` secepat mungkin agar Xendit tidak melakukan *retry* berulang.
* **Konektivitas HTTPS:** URL publik via Cloudflare Tunnel aktif dengan pengecualian rule WAF (*Bot Fight Mode*) pada `/api/webhooks/xendit`.

---

## 5. Spesifikasi API Contract

| Method | Endpoint | Deskripsi | Payload / Query | Response Sukses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/campaign` | Ambil data progres kampanye | `-` | `{ target_amount, current_amount, total_donors }` |
| `GET` | `/api/donations` | Ambil daftar donatur terbaru (`PAID`) | `?limit=10` | `Array<{ external_id, donor_name, amount, message, paid_at }>` |
| `POST` | `/api/donations` | Buat transaksi & Xendit Invoice | `{ donor_name, is_anonymous, donor_email, amount, message }` | `{ external_id, invoice_url, status: "PENDING" }` |
| `GET` | `/api/donations/[externalId]` | Cek status transaksi untuk struk | Path param `externalId` | `{ external_id, donor_name, amount, status, payment_method, paid_at }` |
| `POST` | `/api/webhooks/xendit` | Callback status dari Xendit | Header `x-callback-token` + Body Xendit | `{ received: true }` |
| `POST` | `/api/demo/reset` | Reset data transaksi demo | Header `x-demo-key` | `{ reset: true }` |

---

## 6. ERD & Skema Database

Desain database terdiri dari **3 tabel utama** yang kompatibel penuh dengan **SQLite** maupun **MySQL**.

```mermaid
erDiagram
    CAMPAIGNS ||--o{ DONATIONS : "has many"
    DONATIONS ||--o{ WEBHOOK_LOGS : "logged in"

    CAMPAIGNS {
        int id PK
        string slug UK
        string title
        bigint target_amount
        bigint current_amount
        datetime created_at
    }

    DONATIONS {
        int id PK
        int campaign_id FK
        string external_id UK
        string xendit_invoice_id
        text invoice_url
        string donor_name
        boolean is_anonymous
        string donor_email
        bigint amount
        text message
        string payment_method
        string status
        datetime paid_at
        datetime created_at
    }

    WEBHOOK_LOGS {
        int id PK
        string external_id
        string event_status
        text payload
        datetime received_at
    }
```

### Keterangan Status Transaksi (`donations.status`)
* `PENDING`: Form baru disubmit, invoice Xendit sudah dibuat, menunggu pembayaran.
* `PAID`: Pembayaran berhasil dikonfirmasi oleh webhook Xendit.
* `EXPIRED`: Batas waktu invoice (1 jam) habis tanpa pembayaran.
* `FAILED`: Transaksi gagal diproses.

---

## 7. Flowchart Sistem

### A. Flowchart End-to-End (Form Donasi hingga Pembayaran Sukses)

```mermaid
flowchart TD
    Start([User Membuka Landing Page]) --> FillForm[User Mengisi Form Donasi & Klik Bayar]
    FillForm --> PostAPI[Frontend: POST /api/donations]
    PostAPI --> Validate{Validasi Input<br/>Nominal >= 10.000?}
    
    Validate -- Tidak Valid --> Return400[Balas 400 Bad Request<br/>Tampilkan Error di Form]
    Return400 --> FillForm
    
    Validate -- Valid --> GenID[Generate external_id Unik<br/>Simpan ke DB Status: PENDING]
    GenID --> CallXendit[Backend: POST api.xendit.co/v2/invoices<br/>Basic Auth: XENDIT_SECRET_KEY]
    CallXendit --> XenditOK{Xendit Berhasil<br/>Buat Invoice?}
    
    XenditOK -- Gagal --> Return500[Balas Error ke Frontend]
    XenditOK -- Berhasil --> SaveURL[Update DB: xendit_invoice_id & invoice_url<br/>Kirim invoice_url ke Frontend]
    
    SaveURL --> RedirectCheckout[Browser Redirect ke Halaman Checkout Xendit]
    RedirectCheckout --> SimulatePay[User Pilih Metode & Klik<br/>Simulate Payment di Test Mode]
    
    SimulatePay --> ParallelRedirect[Browser Redirect ke<br/>/donasi/sukses?ref=external_id]
    SimulatePay --> ParallelWebhook[Xendit Kirim POST Webhook<br/>ke /api/webhooks/xendit]
    
    ParallelRedirect --> PollStatus[Halaman Sukses: GET /api/donations/externalId<br/>Tampilkan SVG Status & Struk Donasi]
    ParallelWebhook --> WebhookFlow([Masuk ke Flowchart Webhook])
```

### B. Flowchart Penanganan Webhook & Idempotency

```mermaid
flowchart TD
    StartWH([POST /api/webhooks/xendit Masuk]) --> CheckToken{Header x-callback-token<br/>== XENDIT_WEBHOOK_TOKEN?}
    
    CheckToken -- Tidak Cocok --> Reject401[Balas 401 Unauthorized<br/>Hentikan Proses]
    CheckToken -- Cocok --> SaveLog[Simpan Raw Payload ke Tabel webhook_logs]
    
    SaveLog --> FindTx[Cari Data di Tabel donations<br/>berdasarkan external_id]
    FindTx --> TxExists{Transaksi<br/>Ditemukan?}
    
    TxExists -- Tidak --> Return200Empty[Log Warning & Balas 200 OK]
    TxExists -- Ya --> CheckIdempotent{Status di DB<br/>Sudah PAID?}
    
    CheckIdempotent -- Ya --> Return200Done[Abaikan Update Saldo<br/>Balas 200 OK - Idempotent]
    CheckIdempotent -- Tidak --> CheckStatus{Status Payload<br/>dari Xendit?}
    
    CheckStatus -- PAID --> DBTx[Jalankan DB Transaction:<br/>1. Update status = PAID, paid_at, payment_method<br/>2. Tambah amount ke campaigns.current_amount]
    DBTx --> Return200OK[Balas 200 OK ke Xendit]
    
    CheckStatus -- EXPIRED --> UpdateExp[Update status = EXPIRED di DB]
    UpdateExp --> Return200OK
    
    CheckStatus -- Lainnya --> Return200OK
```

---

## 8. Analisis Payment Gateway (Xendit Quick Setup) & Edge Cases

### Setup Cepat Xendit (Test Mode)
1. Aktifkan toggle **Test Mode** di Dashboard Xendit.
2. Buat **Secret API Key** (*Settings → Developers → API Keys*) dengan izin **Write** pada *Money-In (Invoices)*.
3. Daftarkan URL Webhook `https://donasi.domain.my.id/api/webhooks/xendit` pada bagian **Invoices paid** (*Settings → Developers → Webhooks*) dan salin **Webhook Verification Token**.
4. Autentikasi API menggunakan **Basic Auth**: `Basic base64(XENDIT_SECRET_KEY + ":")`.

### Mitigasi Titik Kritis (Edge Cases) Saat Demo
1. **Race Condition (Redirect Lebih Cepat dari Webhook):** Jika halaman `/donasi/sukses` terbuka saat status masih `PENDING`, jalankan *short polling* otomatis setiap 2 detik (maksimal 5 kali) ke `GET /api/donations/[externalId]` hingga status berubah menjadi `PAID`.
2. **Duplicate Webhook (Retry Xendit):** Terapkan *Idempotency Check* di backend agar saldo kampanye tidak pernah bertambah dua kali untuk `external_id` yang sama.
3. **Blokir Cloudflare WAF:** Tambahkan *WAF Custom Rule* di Cloudflare untuk mengecualikan (*Skip*) *Bot Fight Mode* pada URI Path `/api/webhooks/xendit`.

---

## 9. Arsitektur Deployment (Proxmox LXC + Docker Compose)

* **Spesifikasi LXC:** Ubuntu 24.04 LTS, 2 vCPU, 2 GB RAM (+ 1 GB Swap), 15 GB Storage.
* **Fitur Wajib Proxmox:** Aktifkan **Nesting** (dan `keyctl` untuk *unprivileged container*) pada menu *Options → Features* LXC sebelum menjalankan Docker.
* **Persistent Volume:** Mount folder `./data:/app/data` di `docker-compose.yml` agar file database SQLite tidak hilang saat container di-restart atau di-rebuild.
* **Routing Publik:** Arahkan subdomain di Cloudflare Tunnel langsung ke `http://localhost:3000` (atau `http://demo-donasi:3000` jika satu Docker network).

### Environment Variables (`.env`)
```env
APP_URL=https://donasi.domain.my.id
DATABASE_URL=file:./data/donasi.db
XENDIT_SECRET_KEY=xnd_development_xxxxxxxxxxxx
XENDIT_WEBHOOK_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxx
DEMO_RESET_KEY=rahasia-reset-demo
```

---

## 10. Matriks Skill & Teknologi yang Digunakan

| Kategori | Teknologi / Library | Penerapan di Proyek |
| :--- | :--- | :--- |
| **Core Backend** | Next.js App Router, TypeScript | Pembuatan REST API Route Handlers & manajemen *server-only env*. |
| **Validasi Data** | `zod` | Validasi input form donasi sebelum diproses ke database & Xendit. |
| **Database Layer** | `better-sqlite3` / `mysql2` | *Prepared statements* & *database transaction* untuk update saldo. |
| **Payment Gateway** | Xendit Invoice API v2 (REST) | Basic Auth, pembuatan invoice, verifikasi `x-callback-token`, *idempotency*. |
| **DevOps & Infra** | Proxmox LXC, Docker Compose, Cloudflare Tunnel | Multi-stage Dockerfile (`standalone`), *persistent volume*, HTTPS & WAF rule. |