// ==============================================================
//  Agenda Pribadi: aplikasi web berlogin yang bisa dipasang di HP.
//  Data tersimpan di project Supabase milikmu sendiri. Kerjakan
//  fungsi bertanda "Minggu N" pada minggu itu.
// ==============================================================

// ---- Minggu 1 · Salin dari Supabase: Project Settings → API ----
const SUPABASE_URL = "https://lrksemkaebodhqmjtvxu.supabase.co";
const SUPABASE_KEY = "sb_publishable_L28bqxBhitgAeQm66-IRBQ_wx-NljUK"; // HANYA kunci publik (publishable/anon)

// Minggu 1 · Kenali jenis kunci API

function jenisKunci(kunci) {
  if (typeof kunci !== "string" || kunci.trim() === "") {
    return "tidak dikenal";
  }
  if (kunci.startsWith("sb_publishable_")) {
    return "publik";
  }
  if (kunci.startsWith("sb_secret_")) {
    return "rahasia";
  }
  if (kunci.startsWith("eyJ")) {
    try {
      const payload = JSON.parse(
        atob(kunci.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
      );

      if (payload.role === "anon") {
        return "publik";
      }

      if (payload.role === "service_role") {
        return "rahasia";
      }
    } catch (error) {
      return "tidak dikenal";
    }
  }
  return "tidak dikenal";
}

// Minggu 2 · Susun alamat REST Supabase
function alamatREST(urlProyek, tabel, filter) {
  const url =
    urlProyek.replace(/\/+$/, "") + "/rest/v1/" + encodeURIComponent(tabel);

  const parameter = new URLSearchParams();
  parameter.set("select", "*");

  let daftar = [];

  if (typeof filter === "string") {
    daftar = [filter];
  } else if (Array.isArray(filter)) {
    daftar = filter;
  } else if (filter && typeof filter === "object") {
    daftar = Object.keys(filter).map(function (kolom) {
      let nilai = String(filter[kolom]);

      if (!/^[a-zA-Z]+\./.test(nilai)) {
        nilai = "eq." + nilai;
      }

      return kolom + "=" + nilai;
    });
  }

  daftar.forEach(function (item) {
    const posisi = item.indexOf("=");
    if (posisi < 1) return;

    const kolom = item.slice(0, posisi).trim();
    const nilai = item.slice(posisi + 1).trim();

    parameter.set(kolom, nilai);
  });

  return url + "?" + parameter.toString();
}

// Minggu 3 · Pesan untuk kode status HTTP
function pesanStatus(kode) {
  kode = Number(kode);

  if (kode === 0) return "Tidak ada koneksi internet";
  if (kode >= 200 && kode < 300) {
    return "Berhasil";
  }

  switch (kode) {
    case 400:
      return "Permintaan tidak valid";
    case 401:
      return "Silakan masuk terlebih dahulu";
    case 403:
      return "Akses ditolak";
    case 404:
      return "Data tidak ditemukan";
    case 409:
      return "Terjadi konflik data";
    case 429:
      return "Terlalu banyak permintaan, coba lagi nanti";
  }

  if (kode >= 500 && kode < 600) return "Server sedang bermasalah";

  return "Terjadi kesalahan (kode " + kode + ")";
}

// Minggu 4 · Periksa manifest PWA
function periksaManifest(manifest) {
  const masalah = [];
  const m = manifest || {};

  // Cek apakah sebuah isian berupa teks yang tidak kosong
  const terisi = (nilai) => typeof nilai === "string" && nilai.trim() !== "";

  if (!terisi(m.name)) masalah.push("name belum diisi");
  if (!terisi(m.short_name)) masalah.push("short_name belum diisi");
  if (!terisi(m.start_url)) masalah.push("start_url belum diisi");

  const displayValid = ["standalone", "fullscreen", "minimal-ui"];
  if (!displayValid.includes(m.display)) {
    masalah.push("display harus standalone, fullscreen, atau minimal-ui");
  }

  // Kumpulkan semua ukuran dari semua ikon.
  // Satu ikon boleh punya beberapa ukuran, dipisah spasi: "192x192 512x512"
  const ikon = Array.isArray(m.icons) ? m.icons : [];
  const semuaUkuran = ikon.flatMap((i) =>
    i && typeof i.sizes === "string"
      ? i.sizes.toLowerCase().split(/\s+/).filter(Boolean)
      : [],
  );

  if (!semuaUkuran.includes("192x192")) masalah.push("Ikon 192x192 belum ada");
  if (!semuaUkuran.includes("512x512")) masalah.push("Ikon 512x512 belum ada");

  return masalah;
}

// Minggu 5 · Periksa isian daftar/masuk
function validasiAkun(email, sandi) {
  const galat = [];
  const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !polaEmail.test(String(email).trim())) {
    galat.push("Format email tidak valid");
  }

  if (!sandi || !String(sandi).trim()) {
    galat.push("Kata sandi wajib diisi");
  }

  return galat;
}

async function daftarAkun(klien, email, sandi) {
  const { data, error } = await klien.auth.signUp({
    email: String(email).trim(),
    password: sandi,
  });

  if (error) return { data, error };

  // Email sudah terdaftar
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return { data, error: { message: "Email sudah terdaftar, silakan masuk" } };
  }

  // Belum ada sesi = menunggu konfirmasi email
  if (!data.session) {
    return { data, error: null, perluKonfirmasi: true };
  }

  return { data, error: null };
}

async function masukAkun(klien, email, sandi) {
  return await klien.auth.signInWithPassword({
    email: String(email).trim(),
    password: sandi,
  });
}

async function keluarAkun(klien) {
  return await klien.auth.signOut();
}

// Minggu 6 · Amankan teks sebelum ditampilkan
function amankanTeks(teks) {
  if (teks === null || teks === undefined) return "";
  return String(teks)
    .replace(/&/g, "&amp;") // WAJIB paling awal
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
  return teks; // ubah & < > " ' menjadi entitas HTML
}

// Minggu 7 · Aturan akses baris (cerminan kebijakan RLS)
function bolehAkses(penggunaId, baris) {
  // hanya pengguna yang masuk dan memiliki baris itu

  // 1. Tolak yang belum masuk lebih dulu (mencegah null === null)
  if (!penggunaId) return false;

  // 2. Baris tanpa pemilik tidak boleh diakses siapa pun
  if (!baris || !baris.user_id) return false;

  // 3. Baru bandingkan pemilik
  return baris.user_id === penggunaId;
}
// Minggu 8 · Strategi cache service worker

function strategiCache(url, asal) {
  const alamat = new URL(url);
  const asalUrl = new URL(asal);

  // Data REST Supabase menggunakan jaringan-dulu
  if (alamat.pathname.startsWith("/rest/v1/")) {
    return "jaringan-dulu";
  }

  // Login Supabase menggunakan jaringan-saja
  if (alamat.pathname.startsWith("/auth/v1/")) {
    return "jaringan-saja";
  }

  // Library dari CDN menggunakan cache-dulu
  if (alamat.hostname === "cdn.jsdelivr.net") {
    return "cache-dulu";
  }

  // Berkas aplikasi dan halaman utama menggunakan cache-dulu
  if (alamat.origin === asalUrl.origin) {
    return "cache-dulu";
  }

  // Situs lainnya menggunakan jaringan-saja
  return "jaringan-saja";
}

// Minggu 9 · Antrean saat offline

class AntrianOffline {
  constructor() {
    this.isi = [];
  }

  // Menambahkan data ke belakang antrean
  tambah(aksi) {
    this.isi.push(aksi);
  }

  // Mengambil data paling awal dari antrean
  ambilBerikut() {
    if (this.isi.length === 0) {
      return null;
    }

    return this.isi.shift();
  }

  // Menghitung jumlah data dalam antrean
  jumlah() {
    return this.isi.length;
  }
}

// Minggu 10 · Jeda sebelum mencoba ulang
function jedaCobaUlang(percobaan) {
  const p = Math.max(0, percobaan); // percobaan negatif dianggap percobaan pertama
  return Math.min(500 * 2 ** p, 8000); // mulai 500 ms, berlipat dua, paling lama 8000 ms
}

// Minggu 11 · Sesi masih berlaku?
function sesiBerlaku(kedaluwarsa, sekarang) {
  if (kedaluwarsa == null) return false; // tanpa sesi (null/undefined) -> false
  return kedaluwarsa - sekarang > 60; // sisa harus lebih dari 60 detik
}

// Minggu 12 · Kelompokkan agenda
function kelompokkanAgenda(daftar, hariIni) {
  // 1) urutkan SALINAN berdasarkan tenggat (null di akhir)
  const urut = [...daftar].sort((a, b) => {
    if (a.tenggat === b.tenggat) return 0;
    if (a.tenggat === null) return 1;
    if (b.tenggat === null) return -1;
    return a.tenggat < b.tenggat ? -1 : 1;
  });

  // 2) semua kelompok disiapkan dulu, jadi tetap ada walau kosong
  const hasil = {
    terlambat: [],
    hariIni: [],
    mendatang: [],
    tanpaTenggat: [],
    selesai: [],
  };

  // 3) bagi ke kelompok; tiap kelompok otomatis urut
  for (const a of urut) {
    if (a.selesai) hasil.selesai.push(a);
    else if (a.tenggat === null) hasil.tanpaTenggat.push(a);
    else if (a.tenggat < hariIni) hasil.terlambat.push(a);
    else if (a.tenggat === hariIni) hasil.hariIni.push(a);
    else hasil.mendatang.push(a);
  }

  return hasil;
}

// Minggu 13 · Batasi percobaan masuk
function bolehKirim(riwayat, sekarang) {
  const terhitung = riwayat.filter((waktu) => sekarang - waktu < 60000);
  return terhitung.length < 5; // paling banyak 5 kali dalam 60 detik terakhir
}

// Minggu 14 · Periksa alamat terbit
function periksaTerbit(url) {
  const masalah = [];

  try {
    // Memeriksa apakah alamat URL valid
    const alamat = new URL(url);

    // 1. Memeriksa penggunaan HTTPS
    if (alamat.protocol !== "https:") {
      masalah.push("Gunakan HTTPS");
    }

    // 2. Memeriksa apakah alamat menggunakan localhost
    const hostname = alamat.hostname.toLowerCase();

    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1"
    ) {
      masalah.push(
        "Alamat lokal tidak bisa dibuka orang lain"
      );
    }

    // 3. Memeriksa apakah alamat folder diakhiri /
    const path = alamat.pathname;

    if (
      !path.endsWith("/") &&
      !path.endsWith(".html") &&
      !path.endsWith(".htm")
    ) {
      masalah.push("Akhiri alamat folder dengan /");
    }

  } catch (error) {
    // Jika alamat bukan URL yang valid
    masalah.push("Alamat tidak valid");
  }

  return masalah;
}

// Minggu 15 · Siap rilis?
function siapRilis(hasil) {
  return true; // siap hanya bila ada hasil uji dan semuanya lulus
}

// ---- Fungsi Supabase: dikerjakan bertahap sesuai materi ----
// Setiap fungsi mengembalikan hasil dari supabase-js: { data, error }.

function buatKlien() {
  return supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

// Minggu 2 · Ambil agenda milikmu, urut dari tenggat terdekat
async function muatAgenda(klien) {
  const { data, error } = await klien
    .from("agenda")
    .select("*")
    .order("tenggat", {
      ascending: true,
      nullsFirst: false,
    });

  return { data, error };
}
// Minggu 3 · Simpan, tandai selesai, dan hapus agenda
async function simpanAgenda(klien, data) {
  const { data: hasil, error } = await klien
    .from("agenda")
    .insert(data)
    .select()
    .single();
  return { data: hasil, error };
}

async function ubahSelesai(klien, id, selesai) {
  const { data, error } = await klien
    .from("agenda")
    .update({ selesai })
    .eq("id", id)
    .select()
    .single();
  return { data, error };
}

async function hapusAgenda(klien, id) {
  const { data, error } = await klien
    .from("agenda")
    .delete()
    .eq("id", id)
    .select();
  return { data, error };
}

// Minggu 5 · Daftar, masuk, dan keluar
async function daftarAkun(klien, email, sandi) {
  const { data, error } = await klien.auth.signUp({ email, password: sandi });
  return { data, error };
}

async function masukAkun(klien, email, sandi) {
  const { data, error } = await klien.auth.signInWithPassword({
    email,
    password: sandi,
  });
  return { data, error };
}

async function keluarAkun(klien) {
  const { error } = await klien.auth.signOut();
  return { error };
}
