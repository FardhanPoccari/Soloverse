// Pengaturan toko yang boleh diubah pemilik situs.
export const storeConfig = {
  storeName: "SOLEVERSE",
  // Verifikasi email saat ini hanya simulasi lokal (tidak ada email yang dikirim), jadi disembunyikan.
  // Ubah ke true setelah ada backend yang benar-benar mengirim email verifikasi.
  emailVerificationEnabled: false,
  // Nomor WhatsApp penerima pesanan, format internasional tanpa tanda + dan tanpa spasi.
  // Contoh: "6281234567890" (62 = kode Indonesia, tanpa angka 0 di depan).
  // Isi hanya dengan nomor milik toko Anda sendiri. Jika dikosongkan, tombol "Kirim via WhatsApp"
  // tidak muncul dan pelanggan diarahkan untuk menyalin pesan.
  whatsappNumber: "6288973009816",
  // Tujuan tombol "Kirim via WhatsApp":
  //   "store"    = whatsappNumber di atas (pesanan masuk ke admin toko). Nomor yang diketik pengunjung ikut ditulis di isi pesan.
  //   "customer" = nomor yang diketik pengunjung (hanya untuk uji coba: pesan dikirim ke nomor pengunjung sendiri)
  sendTarget: "store",
  // Harga di katalog masih contoh (simulasi). Ubah ke false setelah pemilik mengisi harga asli di src/data/products.js.
  pricesAreDemo: true,
  priceDemoLabel: "Harga simulasi (DEMO)",
  priceDemoNote: "Harga di situs masih simulasi. Harga final dikonfirmasi admin.",
  shippingNote: "Ongkos kirim akan dikonfirmasi oleh admin melalui WhatsApp.",
  totalNote: "Total akhir akan dikonfirmasi oleh admin.",

  // Kontak yang tampil di bagian "Tentang Kami". Ubah di sini saja; kartu yang datanya kosong otomatis disembunyikan.
  // Catatan: nomor di bawah ini untuk tampilan kontak. Nomor penerima pesanan checkout tetap whatsappNumber di atas.
  contact: {
    email: "grenadinesyahira10@gmail.com",
    phoneDisplay: "0895-8095-34700",
    phoneIntl: "62895809534700", // format internasional untuk tel: dan wa.me
    addressLines: ["Jl. La Sucipto Gg. 22", "Perum Graha Cipta Residence D14"],
    // Teks pencarian peta. Tambahkan kota dan kode pos di sini agar penanda peta lebih tepat.
    mapQuery: "Jl. La Sucipto Gg. 22, Perum Graha Cipta Residence D14",
  },
}
