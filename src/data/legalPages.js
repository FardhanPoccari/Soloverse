// Isi halaman hukum. Teks sengaja singkat dan hanya memuat hal yang memang berlaku di situs ini.
// Setiap tanda [ISI DATA TOKO] WAJIB dilengkapi pemilik toko sebelum situs dipublikasikan.
// Tidak ada kebijakan, garansi, atau klaim hukum yang dikarang di sini.
export const TODO = "[ISI DATA TOKO]"

const identity = [
  `Nama usaha: ${TODO}`,
  `Alamat: ${TODO}`,
  `Email: ${TODO}`,
  `WhatsApp: ${TODO}`,
]

export const legalPages = {
  "kebijakan-privasi": {
    path: "/kebijakan-privasi",
    title: "Kebijakan Privasi — SOLEVERSE",
    description: "Data apa yang dikumpulkan SOLEVERSE, di mana disimpan, dan bagaimana digunakan.",
    heading: "KEBIJAKAN PRIVASI.",
    updated: TODO,
    sections: [
      {
        heading: "Pengelola situs",
        items: identity,
      },
      {
        heading: "Data yang kami terima",
        paragraphs: ["Saat membuat akun dan memesan, kamu mengisi data berikut:"],
        items: [
          "Nama, alamat email, dan kata sandi (saat daftar).",
          "Nomor WhatsApp (opsional saat daftar, dipakai untuk mengisi formulir checkout).",
          "Nama penerima, nomor telepon, dan alamat pengiriman (saat checkout).",
          "Isi keranjang, favorit, dan riwayat pesanan.",
        ],
      },
      {
        heading: "Di mana data disimpan",
        paragraphs: [
          "Saat ini situs berjalan tanpa server dan tanpa database online. Data akun, keranjang, favorit, dan riwayat pesanan disimpan di penyimpanan browser (localStorage) pada perangkat yang kamu pakai. Data tidak otomatis sampai ke kami dan tidak ikut pindah ke perangkat lain.",
          "Menghapus data situs di browser akan menghapus data tersebut. Kata sandi disimpan dalam bentuk sandi acak (hash) sederhana untuk simulasi lokal, bukan sistem keamanan tingkat server.",
        ],
      },
      {
        heading: "Kapan data sampai ke kami",
        paragraphs: [
          "Pesanan baru sampai ke admin ketika kamu menekan tombol WhatsApp di halaman konfirmasi. Pesan yang terkirim berisi ringkasan pesanan dan data pengiriman yang kamu isi. Setelah itu data berada di WhatsApp dan tunduk pada kebijakan WhatsApp.",
        ],
      },
      {
        heading: "Layanan pihak ketiga",
        items: [
          "Google Fonts: font dimuat dari server Google.",
          "Google Maps: peta di bagian Tentang Kami dimuat dari Google.",
          "WhatsApp: dipakai untuk mengirim pesanan atas tindakanmu sendiri.",
        ],
      },
      {
        heading: "Penggunaan data",
        paragraphs: [
          "Data pesanan dipakai untuk memproses dan mengonfirmasi pesananmu. Penggunaan lain, lama penyimpanan di sisi toko, dan cara meminta penghapusan data: " + TODO + ".",
        ],
      },
      {
        heading: "Pertanyaan tentang data",
        paragraphs: [`Hubungi kami lewat kontak di atas. Kontak khusus data pribadi: ${TODO}.`],
      },
    ],
  },

  "syarat-ketentuan": {
    path: "/syarat-ketentuan",
    title: "Syarat & Ketentuan — SOLEVERSE",
    description: "Ketentuan penggunaan situs dan pemesanan di SOLEVERSE.",
    heading: "SYARAT & KETENTUAN.",
    updated: TODO,
    sections: [
      {
        heading: "Penjual",
        items: identity,
      },
      {
        heading: "Tentang situs ini",
        paragraphs: [
          "SOLEVERSE adalah toko sneakers independen. Kami bukan situs resmi dan tidak berafiliasi dengan merek yang produknya kami jual. Nama merek hanya dipakai untuk menyebut produk.",
        ],
      },
      {
        heading: "Harga dan stok",
        paragraphs: [
          "Harga dan ukuran yang tampil saat ini masih berupa contoh (DEMO) dan belum terhubung ke stok. Harga dan ketersediaan final dikonfirmasi admin sebelum pesanan dianggap berlaku.",
        ],
      },
      {
        heading: "Cara memesan",
        items: [
          "Pesanan dibuat dari keranjang, lalu dikirim ke admin lewat WhatsApp.",
          "Situs tidak memproses pembayaran. Metode dan tahap pembayaran: " + TODO + ".",
          "Pesanan baru dianggap diterima setelah admin mengonfirmasi. Mengirim pesan WhatsApp belum berarti pesanan disetujui.",
          "Ongkos kirim dikonfirmasi admin. Jasa dan estimasi pengiriman: " + TODO + ".",
        ],
      },
      {
        heading: "Akun",
        paragraphs: [
          "Kamu bertanggung jawab menjaga kerahasiaan kata sandi dan mengisi data dengan benar. Akun saat ini tersimpan di browser perangkatmu (lihat Kebijakan Privasi).",
        ],
      },
      {
        heading: "Pengembalian, penukaran, dan garansi",
        paragraphs: [`Lihat halaman Pengembalian. Ketentuan garansi, bila ada: ${TODO}.`],
      },
      {
        heading: "Hukum yang berlaku dan penyelesaian sengketa",
        paragraphs: [TODO],
      },
    ],
  },

  pengembalian: {
    path: "/pengembalian",
    title: "Pengembalian & Penukaran — SOLEVERSE",
    description: "Ketentuan pengembalian dan penukaran produk di SOLEVERSE.",
    heading: "PENGEMBALIAN & PENUKARAN.",
    updated: TODO,
    sections: [
      {
        heading: "Catatan untuk pemilik toko",
        paragraphs: [
          "Halaman ini sengaja belum berisi kebijakan. Isi setiap bagian bertanda " + TODO + " sesuai aturan toko yang benar-benar akan dijalankan.",
        ],
      },
      {
        heading: "Masa pengembalian",
        paragraphs: [`Batas waktu pengajuan setelah barang diterima: ${TODO}.`],
      },
      {
        heading: "Syarat barang",
        paragraphs: [`Kondisi barang yang bisa dikembalikan atau ditukar: ${TODO}.`],
      },
      {
        heading: "Cara mengajukan",
        paragraphs: [`Hubungi admin lewat: ${TODO}. Data yang perlu dikirim: ${TODO}.`],
      },
      {
        heading: "Biaya pengiriman pengembalian",
        paragraphs: [`Ditanggung oleh: ${TODO}.`],
      },
      {
        heading: "Pengembalian dana atau penukaran",
        paragraphs: [`Bentuk dan lama proses: ${TODO}.`],
      },
      {
        heading: "Kontak",
        items: identity,
      },
    ],
  },
}
