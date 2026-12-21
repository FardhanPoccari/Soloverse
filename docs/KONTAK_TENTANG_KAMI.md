# Kontak di Tentang Kami

Data ada di `src/data/storeConfig.js`, objek `contact` (email, phoneDisplay, phoneIntl, addressLines, mapQuery). Kartu yang datanya dikosongkan otomatis hilang.

- Email -> `mailto:` (subjek "Pertanyaan SOLEVERSE")
- Telepon -> `tel:+62895809534700`; tombol Chat WhatsApp -> `wa.me/62895809534700` (tab baru)
- Alamat -> Google Maps (tab baru); peta tertanam memakai pencarian alamat yang sama
- Tombol Salin di tiap kartu

Nomor kontak ini terpisah dari `whatsappNumber` (penerima pesanan checkout, tetap 6288973009816).
Peta tertanam butuh internet dan memuat Google Maps; tambahkan kota dan kode pos di `mapQuery` agar penanda lebih tepat.
