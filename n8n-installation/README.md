# Panduan Instalasi & Menjalankan n8n Lokal (Docker)

Panduan ini khusus untuk memasang dan menjalankan **n8n** di komputer lokal sebelum melakukan *import* workflow JSON. Untuk langkah konfigurasi workflow dan demo, lihat [docs/CARA_MENGGUNAKAN.md](../docs/CARA_MENGGUNAKAN.md).

---

## Opsi 1: Menggunakan Docker Compose (Direkomendasikan)

### Prasyarat
- **Docker Desktop** sudah terpasang dan berjalan ([Download Docker Desktop](https://www.docker.com/products/docker-desktop/)).

### Langkah Menjalankan
1. Buka terminal (PowerShell / Command Prompt / Bash), lalu masuk ke folder `n8n-installation`:
   ```bash
   cd n8n-installation
   ```
2. Jalankan n8n di *background*:
   ```bash
   docker compose up -d
   ```
3. Tunggu beberapa detik hingga container aktif, lalu buka browser ke:
   ```text
   http://localhost:5678
   ```
4. Buat akun lokal n8n pertama kali (*Owner Account*), lalu lanjut ke panduan import workflow di [docs/CARA_MENGGUNAKAN.md](../docs/CARA_MENGGUNAKAN.md).

### Perintah Tambahan yang Sering Dipakai
- **Cek status container:**
  ```bash
  docker compose ps
  ```
- **Lihat log n8n (jika ada error):**
  ```bash
  docker compose logs -f
  ```
- **Menghentikan n8n (data workflow tetap tersimpan di volume `n8n_data`):**
  ```bash
  docker compose down
  ```
- **Update ke versi n8n terbaru:**
  ```bash
  docker compose pull && docker compose up -d
  ```

---

## Opsi 2: Menggunakan 1 Perintah `docker run` (Tanpa Compose)
```bash
docker volume create n8n_data
docker run -d --name n8n-retur-umkm -p 5678:5678 -e TZ=Asia/Jakarta -e GENERIC_TIMEZONE=Asia/Jakarta -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n:latest
```

---

## Opsi 3: Alternatif Tanpa Docker (via Node.js)
Jika tidak menggunakan Docker dan sudah memasang **Node.js (v18+ / v20+)**:
```bash
npx n8n
```
Lalu buka `http://localhost:5678` di browser.

---

## Catatan Singkat
- Data workflow dan kredensial yang kamu buat di n8n tersimpan aman di volume Docker `n8n_data` (tidak terhapus saat container dimatikan dengan `docker compose down`).
- Pastikan port `5678` tidak sedang digunakan oleh aplikasi lain.
