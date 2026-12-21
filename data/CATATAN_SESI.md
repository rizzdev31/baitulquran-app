# Serah terima demo donasi BQ ke Proxmox

Ringkasan percakapan dan hasil pengujian per 21 Desember 2026. Pengguna akan mengunggah repositori sendiri. Konfigurasi webhook dilanjutkan setelah aplikasi berjalan di Proxmox dan memiliki hostname HTTPS tetap.

## Pekerjaan lokal

- Komponen frontend yang sudah ada dilanjutkan sesuai PRD. Enam program memakai SQLite untuk menyimpan transaksi, saldo, dan riwayat donasi. Checkout memakai Xendit Invoice v2 Test Mode.
- Logo dari `logo.svg` sudah dipasang di navbar, menu seluler, dan footer. Setelah penyesuaian terakhir, lebarnya 88 piksel di navbar ponsel, 104 piksel di navbar desktop, dan 116 piksel di footer.
- Build standalone, TypeScript, dan tes integrasi lulus. Chrome diuji pada lebar 375 dan 1440 piksel. Dengan callback sintetis, struk berubah dari `PENDING` menjadi `PAID`. Delapan pengiriman callback untuk satu donasi Rp25.000 hanya menambah saldo Rp25.000.
- Pengujian ke akun Xendit Test Mode mula-mula mendapat `403`. Pada percobaan berikutnya Xendit berhasil membuat invoice Rp10.000. Saat pengecekan terakhir, API Xendit dan struk lokal sama-sama menunjukkan `PENDING`. Checkout staging sempat menampilkan halaman galat. Pembayaran dan pengiriman webhook dari Xendit masih perlu diuji.
- Konfigurasi Compose lolos pemeriksaan. Docker Desktop dan WSL di komputer pengembangan mengalami timeout. Data SQLite bertahan setelah **proses standalone** dimulai ulang. Persistensi setelah **container dibuat ulang** masih harus dibuktikan di LXC.

## Mulai dari sini di Proxmox

1. Siapkan LXC dan clone repositori setelah diunggah. Ikuti [langkah Docker Compose di README](../README.md#docker-compose-di-proxmox-lxc) untuk spesifikasi lingkungan, izin direktori data, dan startup.
2. Buat `.env` di LXC dari `.env.example`. Isi kredensial Xendit Test Mode melalui akses privat dan tetapkan `APP_URL` ke origin HTTPS tetap. Instalasi dari Git memulai database demo baru. Invoice lokal sebelumnya hanya tercatat di database pada komputer pengembangan.
3. Periksa `docker compose ps` dan `curl -fsS http://127.0.0.1:3000/api/campaign` dari dalam LXC. Hubungkan hostname HTTPS ke aplikasi, lalu cek beranda dan statistik lewat hostname tersebut.
4. Daftarkan `https://<hostname-demo>/api/webhooks/xendit` untuk Invoice/Payment Link di dashboard Xendit **Test Mode**. Pastikan URL tujuan benar untuk akun tersebut karena pengaturan berlaku pada invoice test akun. Belum ada perubahan pengaturan webhook selama sesi lokal.
5. Catat saldo awal dari `/api/campaign`. Buat **invoice baru** Rp10.000 untuk Pray for Padang dari aplikasi di LXC. Simpan referensinya, lakukan simulasi pembayaran di checkout Xendit, dan cocokkan tiga hasil: webhook memperoleh HTTP 200, struk menjadi `PAID`, dan saldo naik tepat Rp10.000. Kirim ulang event yang sama dari dashboard dan periksa saldo sekali lagi.
6. Jalankan `docker compose up -d --force-recreate --wait`, lalu periksa referensi yang sama melalui `/api/donations/<external_id>`. Struk harus tetap `PAID` dengan saldo dan jumlah donatur yang sama. Langkah ini menguji mount `./data:/app/data`.

File ini adalah ringkasan untuk repositori. Kredensial, tautan checkout, dan database transaksi disimpan terpisah dari Git.
