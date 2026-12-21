const { chromium } = require('playwright')
const B='http://127.0.0.1:5177', S='/home/claude/w13/shots/'
let fails=0; const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)}
const cartBtn=p=>p.locator('button[aria-label*=eranjang], a[aria-label*=eranjang]').first()
async function addProduct(p,id,sizeIdx,qty){
  await p.goto(`${B}/product/${id}`,{waitUntil:'networkidle'})
  await p.locator('label.size').nth(sizeIdx).click()
  for(let i=1;i<qty;i++) await p.locator('.pd__qty').getByRole('button',{name:'Tambah jumlah'}).click()
  await p.getByRole('button',{name:'TAMBAH KE KERANJANG'}).click(); await p.waitForTimeout(300)
}
const vis=(p,sel)=>p.locator(sel).locator('visible=true')
async function overflow(p){return p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)}
async function run(name,vp,mobile,full){
 const br=await chromium.launch(); const ctx=await br.newContext({viewport:vp,isMobile:mobile,hasTouch:mobile,permissions:['clipboard-read','clipboard-write']}); const p=await ctx.newPage()
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|TUNNEL|ERR_/.test(m.text()))errs.push(m.text())})
 await p.goto(B,{waitUntil:'networkidle'})
 // 18 keranjang kosong
 await p.goto(B+'/checkout',{waitUntil:'networkidle'})
 ok(await p.getByRole('heading',{name:'KERANJANG MASIH KOSONG.'}).isVisible(),`${name}: /checkout kosong diblokir`)
 await cartBtn(p).click(); await p.waitForTimeout(500)
 ok(await p.getByRole('button',{name:'CHECKOUT'}).isDisabled(),`${name}: tombol CHECKOUT nonaktif saat kosong`)
 await p.keyboard.press('Escape')
 // 1-3
 await addProduct(p,'nike-air-force-1-07',3,1)
 const sz0=(await p.locator('label.size').nth(3).textContent()).trim()
 await addProduct(p,'adidas-samba-og',2,2)
 await addProduct(p,'nike-air-force-1-07',3,1)
 await cartBtn(p).click(); await p.waitForTimeout(600)
 ok(await p.locator('.line').count()===2,`${name}: 2 baris keranjang`)
 await p.locator('.line',{hasText:'Samba'}).getByRole('button',{name:'Tambah jumlah'}).click(); await p.waitForTimeout(200)
 await p.locator('.line',{hasText:'Samba'}).getByRole('button',{name:'Kurangi jumlah'}).click(); await p.waitForTimeout(200)
 ok(await p.locator('.line',{hasText:'Samba'}).locator('output').textContent()==='2',`${name}: ubah qty`)
 // tambah satu lalu hapus
 await p.keyboard.press('Escape'); await addProduct(p,'nike-dunk-low',1,1); await cartBtn(p).click(); await p.waitForTimeout(500)
 ok(await p.locator('.line').count()===3,`${name}: baris ke-3`)
 await p.locator('.line',{hasText:'Dunk'}).getByRole('button',{name:/Hapus/}).click(); await p.waitForTimeout(200)
 ok(await p.locator('.line').count()===2,`${name}: hapus produk`)
 await p.reload({waitUntil:'networkidle'}); await cartBtn(p).click(); await p.waitForTimeout(500)
 ok(await p.locator('.line').count()===2,`${name}: keranjang bertahan setelah refresh`)
 await p.screenshot({path:S+`${name}-1-cart.png`})
 // checkout
 await p.getByRole('button',{name:'CHECKOUT'}).click(); await p.waitForURL('**/checkout'); await p.waitForTimeout(600)
 ok(new URL(p.url()).pathname==='/checkout',`${name}: masuk /checkout`)
 ok(await vis(p,'.cprog__step.is-current').textContent().then(t=>t.includes('INFORMATION')),`${name}: progress INFORMATION aktif`)
 await p.screenshot({path:S+`${name}-2-checkout-info.png`})
 // validasi
 await p.fill('#ck-name','B'); await p.fill('#ck-phone','abc'); await p.fill('#ck-email','salah'); await p.fill('#ck-address','pendek'); await p.fill('#ck-postal','12'); await p.locator('#ck-city').focus(); await p.locator('#ck-district').focus(); await p.locator('#ck-note').focus()
 await p.waitForTimeout(200)
 ok(await p.locator('#ck-name-error').isVisible(),`${name}: error live muncul setelah blur`)
 await vis(p,'button:has-text("LANJUT KE REVIEW")').first().click(); await p.waitForTimeout(300)
 const errTexts=await p.locator('.cfield__error').allTextContents(); ok(errTexts.length===8,`${name}: 8 error (nama, hp, email, alamat, provinsi, kota, kec, pos): ${errTexts.length}`)
 ok(await p.inputValue('#ck-name')==='B'&&await p.inputValue('#ck-address')==='pendek',`${name}: data tidak terhapus saat error`)
 await p.screenshot({path:S+`${name}-3-checkout-error.png`})
 // isi valid
 await p.fill('#ck-name','Budi Santoso'); await p.fill('#ck-phone','081234567890'); await p.fill('#ck-email','budi@email.com'); await p.fill('#ck-address','Jl. Merdeka No. 10 RT 02/RW 03'); await p.selectOption('#ck-province','DKI Jakarta'); await p.fill('#ck-city','Jakarta Selatan'); await p.fill('#ck-district','Kebayoran Baru'); await p.fill('#ck-postal','12130'); await p.fill('#ck-note','Tolong bungkus rapi')
 await p.waitForTimeout(200)
 ok(await p.locator('.cfield__error').count()===0,`${name}: tanpa error setelah valid`)
 // refresh menjaga isian
 await p.reload({waitUntil:'networkidle'}); ok(await p.inputValue('#ck-name')==='Budi Santoso'&&await p.inputValue('#ck-province')==='DKI Jakarta',`${name}: isian form bertahan setelah refresh`)
 await vis(p,'button:has-text("LANJUT KE REVIEW")').first().click(); await p.waitForTimeout(500)
 ok(await p.getByRole('heading',{name:'PERIKSA PESANAN.'}).isVisible(),`${name}: langkah REVIEW`)
 ok(await vis(p,'.cprog__step.is-current').textContent().then(t=>t.includes('REVIEW')),`${name}: progress REVIEW`)
 ok(await p.locator('.creview .rlist__row').count()===2,`${name}: review 2 produk`)
 const rv=await p.locator('.creview').textContent(); ok(rv.includes('Budi Santoso')&&rv.includes('DKI Jakarta')&&rv.includes('Tolong bungkus rapi')&&rv.includes('EU '+sz0),`${name}: review memuat data & ukuran`)
 const sumTxt=await p.locator('.csum').textContent(); ok(/Dikonfirmasi admin/.test(sumTxt)&&sumTxt.includes('Ongkos kirim akan dikonfirmasi oleh admin melalui WhatsApp.')&&sumTxt.includes('Total akhir akan dikonfirmasi oleh admin.'),`${name}: catatan ongkir tidak dikarang`)
 if(!mobile||true){ await p.screenshot({path:S+`${name}-4-review.png`}) }
 // kembali ke info -> data tetap
 await vis(p,'button:has-text("UBAH INFORMASI")').first().click(); await p.waitForTimeout(300)
 ok(await p.inputValue('#ck-city')==='Jakarta Selatan'&&await p.inputValue('#ck-note')==='Tolong bungkus rapi',`${name}: data tetap saat kembali`)
 await vis(p,'button:has-text("LANJUT KE REVIEW")').first().click(); await p.waitForTimeout(400)
 // klik ganda konfirmasi
 const btn=vis(p,'button:has-text("KONFIRMASI PESANAN")').first()
 await btn.dblclick({delay:10}); await btn.click({force:true,timeout:500}).catch(()=>{})
 await p.waitForURL('**/order-success/**',{timeout:6000}); await p.waitForTimeout(1800)
 const code=await p.getByTestId('order-code').textContent()
 ok(/^SV-\d{6}-[A-Z0-9]{4}$/.test(code),`${name}: kode pesanan ${code}`)
 const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('soleverse:orders:v1')||'[]'))
 ok(stored.length===1,`${name}: hanya 1 pesanan setelah klik ganda (${stored.length})`)
 ok(stored[0].status==='menunggu_kirim'&&stored[0].customer.province==='DKI Jakarta',`${name}: status awal + provinsi tersimpan`)
 ok(JSON.parse(await p.evaluate(()=>localStorage.getItem('soleverse:cart:v1')||'[]')).length===0,`${name}: keranjang dikosongkan`)
 ok(await p.getByText('YOUR ORDER IS READY').isVisible()&&await p.getByText('Pesanan Anda belum dikonfirmasi.',{exact:false}).isVisible(),`${name}: halaman sukses + teks belum dikonfirmasi`)
 ok(!/pembayaran berhasil|payment success/i.test(await p.locator('main').textContent()),`${name}: tidak mengklaim pembayaran berhasil`)
 await p.screenshot({path:S+`${name}-5-success.png`,fullPage:true})
 // WA
 await p.evaluate(()=>document.addEventListener('click',e=>{const a=e.target.closest('a[href^="https://wa.me"]'); if(a){window.__wa=a.href; e.preventDefault()}},true))
 const wa=p.locator('a:has-text("KIRIM VIA WHATSAPP")'); const href=await wa.getAttribute('href')
 ok(href.startsWith('https://wa.me/6288973009816?text='),`${name}: tujuan nomor admin 6288973009816`)
 const msg=decodeURIComponent(href.split('?text=')[1]); require('fs').writeFileSync(S+`pesan-wa.txt`,msg)
 const need=['Halo Admin SOLEVERSE!','Toko: SOLEVERSE','Kode Pesanan: '+code,'Tanggal Pesanan:','Brand: Nike','Brand: Adidas','Ukuran: EU '+sz0,'Jumlah: 2','Harga satuan: Rp','Subtotal produk: Rp','Total Barang: 4','Subtotal Keseluruhan: Rp','Ongkos kirim: akan dikonfirmasi admin','Nama: Budi Santoso','WhatsApp: 081234567890','Provinsi: DKI Jakarta','Kecamatan: Kebayoran Baru','Kota/Kabupaten: Jakarta Selatan','Catatan: Tolong bungkus rapi']
 const miss=need.filter(x=>!msg.includes(x)); ok(miss.length===0,`${name}: pesan WA lengkap ${miss.join('|')}`)
 ok(href.includes('%0A')&&!href.includes('\n'),`${name}: pesan di-encodeURIComponent`)
 ok(await p.locator('.osuccess__chip').textContent().then(t=>t.includes('Menunggu dikirim ke WhatsApp')),`${name}: status sebelum WA dibuka`)
 await p.locator('main .otl__step').first().waitFor(); ok(await p.locator('main .otl__step').count()===6&&await p.locator('main .otl__step.is-done').count()===1&&await p.locator('main .otl__step.is-pending').count()===5,`${name}: timeline awal 1 selesai 5 belum`)
 ok(await p.getByRole('button',{name:'SIMPAN PDF'}).isVisible()&&await p.getByRole('button',{name:'CETAK STRUK'}).isVisible()&&await p.getByRole('button',{name:'SALIN KODE PESANAN'}).isVisible(),`${name}: tombol struk lengkap`)
 await p.getByRole('button',{name:'SALIN KODE'}).first().click(); await p.waitForTimeout(200); ok(await p.getByRole('button',{name:'TERSALIN'}).first().isVisible(),`${name}: salin kode memberi umpan balik`)
 await p.getByRole('button',{name:'LIHAT STRUK'}).click(); await p.waitForTimeout(500); const rc=p.locator('#os-receipt .receipt'); ok(await rc.isVisible(),`${name}: struk terbuka (akordeon)`); ok(await rc.evaluate(e=>e.scrollWidth<=e.clientWidth+1),`${name}: struk tidak terpotong`); await rc.screenshot({path:S+`${name}-8-receipt.png`})
 await wa.click(); await p.waitForTimeout(400)
 ok(((await p.evaluate(()=>window.__wa))||'').startsWith('https://wa.me/6288973009816'),`${name}: WA hanya terbuka lewat tombol`)
 ok(await p.locator('.osuccess__chip').textContent().then(t=>t.includes('Menunggu konfirmasi admin')&&!t.includes('dikonfirmasi oleh')),`${name}: setelah WA dibuka = menunggu konfirmasi (bukan dikonfirmasi)`)
 ok(await p.locator('main .otl__step.is-active').count()===1&&(await p.locator('main .otl__step.is-active').textContent()).includes('Menunggu konfirmasi')&&await p.locator('main .otl__step.is-done').count()===1&&await p.locator('main .otl__step.is-pending').count()===4,`${name}: timeline setelah WA: tahap 2 aktif, tidak maju otomatis`)
 ok(/status lokal/i.test(await p.locator('main .otl__local').textContent()),`${name}: penjelasan status lokal`)
 // refresh halaman sukses
 await p.reload({waitUntil:'networkidle'}); ok(await p.getByTestId('order-code').textContent()===code,`${name}: halaman sukses bertahan setelah refresh`)
 await p.goto(B+'/order-success/SV-NOPE',{waitUntil:'networkidle'}); ok(await p.getByText('PESANAN TIDAK DITEMUKAN.').isVisible(),`${name}: orderId tak dikenal ditangani`)
 // riwayat
 await p.goto(B,{waitUntil:'networkidle'})
 if(mobile){ await p.getByRole('button',{name:'Buka menu'}).click(); await p.waitForTimeout(400); await p.locator('.nav__mobile-orders').click() } else await p.locator('button[aria-label*="esanan saya"]').first().click()
 await p.waitForTimeout(600)
 const card=p.locator('.order-card').first(); const ct=await card.textContent()
 ok(ct.includes(code)&&ct.includes('4 barang')&&ct.includes('Total')&&ct.includes('Menunggu konfirmasi admin'),`${name}: kartu riwayat id/jumlah/total/status`)
 await p.screenshot({path:S+`${name}-6-orders.png`})
 await card.getByRole('button',{name:'DETAIL PESANAN'}).click(); await p.waitForTimeout(600)
 ok(await card.locator('.receipt').isVisible()&&await card.locator('.otl__step').count()===6,`${name}: detail pesanan + struk + timeline`)
 await p.screenshot({path:S+`${name}-6b-orders-detail.png`})
 await card.locator('select').selectOption('dikirim'); await p.waitForTimeout(300)
 ok(await card.locator('.otl__step.is-done').count()===4&&await card.locator('.otl__step.is-active').count()===1&&(await card.locator('.otl__step.is-active').textContent()).includes('dikirim'),`${name}: status manual dikirim -> timeline`)
 ok((await card.locator('.otl__step.is-done time').count())>=2,`${name}: timestamp tercatat untuk status`)
 // filter dan pencarian
 await p.locator('[aria-label="Filter status pesanan"]').getByRole('button',{name:/^Dikirim/}).click(); await p.waitForTimeout(200); ok(await p.locator('.order-card').count()===1,`${name}: filter Dikirim`)
 await p.locator('[aria-label="Filter status pesanan"]').getByRole('button',{name:/^Selesai/}).click(); await p.waitForTimeout(200); ok(await p.locator('.order-card').count()===0&&await p.getByText('Tidak ada pesanan yang cocok').isVisible(),`${name}: filter kosong menampilkan pesan`)
 await p.locator('[aria-label="Filter status pesanan"]').getByRole('button',{name:/^Semua/}).click(); await p.getByPlaceholder(/Cari kode/).fill(code.slice(0,9)); await p.waitForTimeout(200); ok(await p.locator('.order-card').count()===1,`${name}: cari kode (awalan)`)
 await p.getByPlaceholder(/Cari kode/).fill('XXXX-NOPE'); await p.waitForTimeout(200); ok(await p.locator('.order-card').count()===0,`${name}: cari kode tidak ada`)
 await p.getByPlaceholder(/Cari kode/).fill(''); await card.locator('select').selectOption('dibatalkan'); await p.waitForTimeout(300); ok(await card.locator('.otl.is-cancelled').count()===1&&await card.locator('.otl__step.is-cancelled').count()===1,`${name}: timeline dibatalkan khusus`)
 await p.locator('[aria-label="Filter status pesanan"]').getByRole('button',{name:/^Dibatalkan/}).click(); await p.waitForTimeout(200); ok(await p.locator('.order-card').count()===1,`${name}: filter Dibatalkan`); await p.screenshot({path:S+`${name}-6c-orders-cancelled.png`})
 await p.locator('[aria-label="Filter status pesanan"]').getByRole('button',{name:/^Semua/}).click(); await card.locator('select').selectOption('menunggu_konfirmasi'); await p.waitForTimeout(200)
 // cetak struk: tangkap dokumen cetak (dialog cetak asli tidak bisa diuji)
 await p.evaluate(()=>{new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n=>{if(n.tagName==='IFRAME'){n.contentWindow.print=()=>{window.__print=n.contentDocument.documentElement.outerHTML}}}))).observe(document.body,{childList:true})})
 await card.getByRole('button',{name:'CETAK STRUK'}).first().click(); await p.waitForTimeout(700)
 const ph=await p.evaluate(()=>window.__print||''); ok(ph.includes(code)&&ph.includes('Budi Santoso')&&ph.includes('@page'),`${name}: dokumen cetak berisi kode+data+@page`)
 const pp=await br.newPage(); await pp.setContent(ph); const pdf=await pp.pdf({format:'A4',printBackground:true}); require('fs').writeFileSync(S+`${name}-struk.pdf`,pdf); ok(await pp.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),`${name}: dokumen cetak tanpa overflow`); if(name==='desktop1440'||name==='mobile390') await pp.screenshot({path:S+`${name}-9-print.png`,fullPage:true}); await pp.close()
 // pesan lagi
 await card.getByRole('button',{name:'PESAN LAGI'}).click(); await p.waitForTimeout(900)
 ok(await p.locator('.line').count()===2,`${name}: Pesan Lagi mengisi keranjang`)
 await p.getByRole('button',{name:'CHECKOUT'}).click(); await p.waitForURL('**/checkout'); await p.waitForTimeout(500)
 ok(await p.inputValue('#ck-name')==='Budi Santoso'&&await p.inputValue('#ck-note')==='','${name}: checkout kedua terisi otomatis (tanpa catatan)'.replace('${name}',name))
 // riwayat bertahan
 await p.reload({waitUntil:'networkidle'}); const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('soleverse:orders:v1')||'[]').length); ok(st===1,`${name}: riwayat tersimpan setelah refresh`)
 // overflow di semua halaman
 for(const path of ['/','/checkout','/order-success/'+code]){ await p.goto(B+path,{waitUntil:'networkidle'}); ok(await overflow(p)<=0,`${name}: tanpa overflow horizontal ${path}`) }
 if(mobile){ // ringkasan lipat
  await p.goto(B+'/checkout',{waitUntil:'networkidle'}); const tg=p.locator('.csum__toggle'); ok(await tg.isVisible()&&!(await p.locator('.csum__list').isVisible()),`${name}: ringkasan terlipat`)
  await tg.click(); await p.waitForTimeout(300); ok(await p.locator('.csum__list').isVisible(),`${name}: ringkasan terbuka`); await p.screenshot({path:S+`${name}-7-summary-open.png`})
 } else { await p.goto(B+'/checkout',{waitUntil:'networkidle'}); const pos=await p.evaluate(()=>getComputedStyle(document.querySelector('.csum')).position); ok(name.startsWith('tablet')?pos!=='sticky':pos==='sticky',`${name}: ringkasan ${pos} (sticky di desktop, lipat di tablet/mobile)`) }
 ok(errs.length===0,`${name}: 0 error konsol ${errs.join(' || ')}`)
 await br.close()
}
(async()=>{
 const sizes=[['desktop1440',{width:1440,height:900},false],['desktop1280',{width:1280,height:720},false],['tablet820',{width:820,height:1180},false],['mobile390',{width:390,height:844},true],['mobile375',{width:375,height:812},true]]
 for(const [n,v,m] of sizes){ console.log('=== '+n); await run(n,v,m) }
 console.log('FAILS',fails); process.exit(fails?1:0)
})()
