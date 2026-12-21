// Data adegan sinematik hero. Karena hero sekarang memakai FOTO produk (bukan model 3D),
// semua adegan adalah transform 2D pada kartu foto: geser, skala, putar, dan opacity.
//
// Satu pose berisi:
//   cx, cy    titik tengah kartu foto, dalam pecahan lebar/tinggi layar (cx 0.5 = tengah layar).
//             Dihitung dari posisi dasar kartu saat animasi dibuat, jadi tetap tepat di semua ukuran layar.
//             Pose "hero" tanpa cx/cy = posisi dasar dari CSS.
//   scale     skala kartu
//   rotate    putaran dalam derajat
//   opacity   0..1
//
// Batas skala sengaja kecil (maks ~1.3). File foto hero hanya 185 px, jadi memperbesar lebih jauh
// akan terlihat pecah. Jika nanti memakai foto beresolusi tinggi, skala boleh dinaikkan.
// Posisi dipilih agar kartu tidak menimpa teks adegan (kiri bawah di layar lebar, bawah di layar sempit).

// Posisi tiap adegan dalam timeline 0..1 (1 = akhir scroll di wrapper hero).
export const SCENE_TIMES = {
  focus: [0.06, 0.2], // scene 2: headline menghilang, foto jadi fokus
  close: [0.2, 0.34], // scene 3: foto membesar sedikit
  upper: [0.36, 0.46], // scene 4, beat 1
  midsole: [0.5, 0.58], // scene 4, beat 2
  outsole: [0.62, 0.68], // scene 4, beat 3
  away: [0.78, 1], // scene 5: foto mengecil dan naik ke kanan
}

// Caption scene 4. Hanya menjelaskan fitur toko yang memang ada. Tidak ada klaim spesifikasi produk.
export const detailCaptions = [
  {
    id: "upper",
    index: "01",
    title: "PILIH MODEL FAVORITMU.",
    text: "Jelajahi koleksi sneakers dari enam merek pilihan. Gunakan fitur pencarian dan filter untuk menemukan sepatu kasual maupun olahraga sesuai gayamu.",
    at: [0.385, 0.49],
  },
  {
    id: "midsole",
    index: "02",
    title: "KENALI SETIAP DETAILNYA.",
    text: "Amati foto, siluet, ukuran, dan tampilan 3D (jika tersedia) sebelum menentukan sneakers pilihanmu.",
    at: [0.54, 0.61],
  },
  {
    id: "outsole",
    index: "03",
    title: "SIMPAN DAN TENTUKAN PILIHANMU.",
    text: "Simpan sneakers favorit ke daftar keinginan atau tambahkan ke keranjang untuk melanjutkan proses pemesanan.",
    at: [0.645, 0.75],
  },
]

export const detailNote = "Foto di atas: Nike Air Force 1 '07. Ini foto produk, bukan model 3D."
export const detailNoteGlb = "Model 3D Nike Air Force 1 (karya freemen, CC-BY 4.0). Warna model belum tentu sama dengan varian yang dijual."

export const heroScenes = {
  // Desktop dan tablet lebar: headline kiri, foto di kanan (tidak menimpa huruf headline).
  wide: {
    hero: { scale: 1, rotate: 0, opacity: 1 },
    focus: { cx: 0.7, cy: 0.5, scale: 1.12, rotate: -2, opacity: 1 },
    close: { cx: 0.68, cy: 0.5, scale: 1.28, rotate: 1.5, opacity: 1 },
    upper: { cx: 0.68, cy: 0.47, scale: 1.28, rotate: -2.5, opacity: 1 },
    midsole: { cx: 0.68, cy: 0.52, scale: 1.24, rotate: 2, opacity: 1 },
    outsole: { cx: 0.68, cy: 0.5, scale: 1.28, rotate: -1, opacity: 1 },
    away: { cx: 0.82, cy: 0.28, scale: 0.62, rotate: 9, opacity: 0.9 },
  },
  // Tablet portrait dan HP: headline di atas, foto di bawahnya. Saat teks adegan muncul di bagian bawah,
  // foto naik ke bagian atas layar supaya tidak tertimpa.
  narrow: {
    hero: { scale: 1, rotate: 0, opacity: 1 },
    focus: { cx: 0.5, cy: 0.4, scale: 1.1, rotate: -2, opacity: 1 },
    close: { cx: 0.5, cy: 0.34, scale: 1.15, rotate: 1.5, opacity: 1 },
    upper: { cx: 0.5, cy: 0.33, scale: 1.15, rotate: -2.5, opacity: 1 },
    midsole: { cx: 0.5, cy: 0.34, scale: 1.12, rotate: 2, opacity: 1 },
    outsole: { cx: 0.5, cy: 0.34, scale: 1.15, rotate: -1, opacity: 1 },
    away: { cx: 0.62, cy: 0.22, scale: 0.6, rotate: 8, opacity: 0.9 },
  },
}
