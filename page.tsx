"use client";

import { useEffect, useState } from "react";
import { Clapperboard, Sparkles, ImagePlus, Copy, Trash2, WandSparkles, History, Video, ShoppingBag } from "lucide-react";

type FormData = {
  product: string; category: string; price: string; audience: string;
  benefits: string; problem: string; commission: string;
};
type Result = { id: string; date: string; product: string; hook: string; script: string; caption: string; hashtags: string[] };

const initial: FormData = {
  product: "", category: "Perawatan & kecantikan", price: "", audience: "Pengguna TikTok yang mencari produk praktis",
  benefits: "", problem: "", commission: ""
};

function makeContent(f: FormData, tone: string): Omit<Result, "id" | "date"> {
  const name = f.product.trim() || "produk ini";
  const benefit = f.benefits.trim() || "praktis digunakan untuk kebutuhan sehari-hari";
  const problem = f.problem.trim() || "ingin mencari solusi yang lebih praktis";
  const hookOptions = [
    `Lagi cari ${f.category.toLowerCase()} yang praktis? Coba lihat ${name}.`,
    `Sebelum checkout ${name}, lihat dulu alasan produk ini menarik.`,
    `Punya masalah ${problem.toLowerCase()}? Ini salah satu produk yang bisa kamu pertimbangkan.`
  ];
  const hook = tone === "soft" ? hookOptions[1] : tone === "story" ? hookOptions[2] : hookOptions[0];
  const priceLine = f.price.trim() ? ` Harga yang tertera saat kamu melihat produk: ${f.price.trim()}.` : "";
  const script = [
    `0–2 detik | HOOK: ${hook}`,
    `2–6 detik | TUNJUKKAN PRODUK: Perkenalkan ${name}. ${benefit}.`,
    `6–8 detik | NILAI: Cocok dipertimbangkan oleh ${f.audience.toLowerCase()}.${priceLine}`,
    `8–10 detik | CTA: Cek detail, ulasan, dan harga terbaru di keranjang kuning.`
  ].join("\n\n");
  const caption = `${name} — ${benefit}. Cek detail dan ulasan produk sebelum membeli. Klik keranjang kuning untuk melihat harga terbaru.`;
  const tags = ["#TikTokAffiliate", "#RacunTikTok", "#RekomendasiProduk", "#BelanjaTikTok",
    "#" + f.category.replace(/[^a-zA-Z0-9]/g, "")];
  return { product: name, hook, script, caption, hashtags: tags };
}

export default function Home() {
  const [form, setForm] = useState<FormData>(initial);
  const [tone, setTone] = useState("energetic");
  const [imageUrl, setImageUrl] = useState("");
  const [result, setResult] = useState<Omit<Result, "id" | "date"> | null>(null);
  const [history, setHistory] = useState<Result[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem("affiliate-studio-history") || "[]")); } catch {}
  }, []);

  const update = (key: keyof FormData, value: string) => setForm(prev => ({ ...prev, [key]: value }));
  const generate = () => {
    if (!form.product.trim()) { setNotice("Isi nama produk terlebih dahulu."); return; }
    const content = makeContent(form, tone);
    setResult(content);
    const next = [{ ...content, id: String(Date.now()), date: new Date().toLocaleString("id-ID") }, ...history].slice(0, 20);
    setHistory(next);
    localStorage.setItem("affiliate-studio-history", JSON.stringify(next));
    setNotice("Konsep konten berhasil dibuat. Periksa klaim produk sebelum dipublikasikan.");
  };
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setNotice("Berhasil disalin."); }
    catch { setNotice("Tidak bisa menyalin otomatis. Pilih teks lalu salin."); }
  };
  const removeHistory = () => { setHistory([]); localStorage.removeItem("affiliate-studio-history"); };

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-600 p-2"><Clapperboard size={23}/></div>
            <div><div className="font-bold tracking-wide">AFFILIATE AI STUDIO</div><div className="text-xs muted">Product-to-content workspace</div></div>
          </div>
          <span className="rounded-full border border-emerald-700/60 px-3 py-1 text-xs text-emerald-300">MVP • Free</span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8">
        <section className="mb-8 grid gap-5 md:grid-cols-[1.35fr_.65fr]">
          <div className="rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-950 via-slate-900 to-slate-900 p-7 md:p-9">
            <div className="mb-3 flex items-center gap-2 text-sm text-violet-200"><Sparkles size={16}/> CREATOR WORKSPACE</div>
            <h1 className="max-w-2xl text-3xl font-extrabold leading-tight md:text-5xl">Ubah ide produk menjadi konten affiliate.</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">Susun hook, skrip video 10 detik, caption, dan hashtag dalam satu tempat. Tanpa wajah dan tanpa perlu merekam suara sendiri.</p>
          </div>
          <div className="panel flex flex-col justify-between p-6">
            <div><div className="mb-3 flex items-center gap-2 font-semibold"><WandSparkles size={18} className="text-violet-300"/> Alur kerja</div>
              {["Masukkan detail produk", "Buat konsep konten", "Salin skrip dan caption", "Produksi video di tahap berikutnya"].map((s,i)=><div key={s} className="mb-3 flex items-center gap-3 text-sm"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-xs">{i+1}</span><span className="text-slate-300">{s}</span></div>)}
            </div>
            <p className="text-xs muted">Tahap 1 menggunakan generator template lokal. Belum memakai model AI eksternal.</p>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[.9fr_1.1fr]">
          <section className="panel p-5 md:p-6">
            <div className="mb-5 flex items-center gap-2"><ShoppingBag className="text-violet-300"/><h2 className="text-xl font-bold">Informasi produk</h2></div>
            <div className="space-y-4">
              <div><label className="label">Nama produk *</label><input value={form.product} onChange={e=>update("product",e.target.value)} placeholder="Contoh: Lampu tidur LED minimalis"/></div>
              <div><label className="label">Kategori</label><select value={form.category} onChange={e=>update("category",e.target.value)}>{["Perawatan & kecantikan","Elektronik","Fashion","Rumah tangga","Makanan & minuman","Perlengkapan bayi","Olahraga","Aksesori","Lainnya"].map(x=><option key={x}>{x}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Harga (opsional)</label><input value={form.price} onChange={e=>update("price",e.target.value)} placeholder="Rp49.000"/></div>
                <div><label className="label">Komisi (opsional)</label><input value={form.commission} onChange={e=>update("commission",e.target.value)} placeholder="Contoh: 15%"/></div>
              </div>
              <div><label className="label">Keunggulan produk</label><textarea value={form.benefits} onChange={e=>update("benefits",e.target.value)} placeholder="Tulis keunggulan yang benar-benar tercantum atau sudah kamu verifikasi."/></div>
              <div><label className="label">Masalah yang dibantu produk</label><input value={form.problem} onChange={e=>update("problem",e.target.value)} placeholder="Contoh: kamar kurang terang"/></div>
              <div><label className="label">Target penonton</label><input value={form.audience} onChange={e=>update("audience",e.target.value)}/></div>
              <div><label className="label">Gaya konten</label><select value={tone} onChange={e=>setTone(e.target.value)}><option value="energetic">Enerjik dan menarik</option><option value="soft">Soft selling</option><option value="story">Problem-solution / storytelling</option></select></div>
              <div>
                <label className="label">Foto produk (pratinjau saja pada MVP ini)</label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-600 bg-slate-900/70 p-4 text-sm text-slate-300 hover:border-violet-400">
                  <ImagePlus className="text-violet-300"/> Pilih foto produk
                  <input className="hidden" type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0]; if(file){setImageUrl(URL.createObjectURL(file));}}}/>
                </label>
                {imageUrl && <img src={imageUrl} alt="Pratinjau produk" className="mt-3 max-h-48 rounded-xl object-contain"/>}
              </div>
              <button onClick={generate} className="primary flex w-full items-center justify-center gap-2"><Sparkles size={18}/> Buat konsep konten</button>
              {notice && <p aria-live="polite" className="text-sm text-violet-200">{notice}</p>}
            </div>
          </section>

          <section className="space-y-6">
            <div className="panel p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Video className="text-violet-300"/><h2 className="text-xl font-bold">Hasil konten</h2></div><span className="text-xs muted">Format 9:16 • 10 detik</span></div>
              {!result ? <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 p-6 text-center"><div className="mb-3 rounded-2xl bg-slate-800 p-4"><Clapperboard size={28} className="text-violet-300"/></div><p className="font-semibold">Belum ada konsep</p><p className="mt-2 max-w-xs text-sm muted">Isi nama produk di sebelah kiri, lalu tekan “Buat konsep konten”.</p></div> :
                <div className="space-y-4">
                  <div className="rounded-xl bg-violet-950/40 p-4"><div className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">Hook pembuka</div><p className="font-semibold leading-6">{result.hook}</p><button onClick={()=>copy(result.hook)} className="secondary mt-3 flex items-center gap-2 text-xs"><Copy size={14}/> Salin hook</button></div>
                  <div><div className="mb-2 flex items-center justify-between"><h3 className="font-semibold">Skrip video 10 detik</h3><button onClick={()=>copy(result.script)} className="secondary flex items-center gap-2 text-xs"><Copy size={14}/> Salin</button></div><pre className="whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-sm leading-6 text-slate-300">{result.script}</pre></div>
                  <div><div className="mb-2 flex items-center justify-between"><h3 className="font-semibold">Caption TikTok</h3><button onClick={()=>copy(result.caption+"\n\n"+result.hashtags.join(" "))} className="secondary flex items-center gap-2 text-xs"><Copy size={14}/> Salin</button></div><div className="rounded-xl bg-slate-950 p-4 text-sm leading-6 text-slate-300">{result.caption}<div className="mt-3 text-violet-300">{result.hashtags.join(" ")}</div></div></div>
                  <p className="text-xs muted">Periksa harga, spesifikasi, manfaat, dan klaim produk berdasarkan informasi penjual sebelum mengunggah.</p>
                </div>}
            </div>

            <div className="panel p-5 md:p-6">
              <div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2"><History className="text-violet-300"/><h2 className="text-lg font-bold">Riwayat di perangkat ini</h2></div><button onClick={removeHistory} className="flex items-center gap-1 text-xs text-rose-300"><Trash2 size={14}/> Hapus</button></div>
              {history.length===0 ? <p className="text-sm muted">Belum ada riwayat tersimpan.</p> : <div className="space-y-3">{history.map(item=><button key={item.id} onClick={()=>setResult(item)} className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-left hover:border-violet-500"><div className="font-semibold">{item.product}</div><div className="mt-1 line-clamp-2 text-sm muted">{item.hook}</div><div className="mt-2 text-xs muted">{item.date}</div></button>)}</div>}
            </div>
          </section>
        </div>
        <footer className="py-8 text-center text-xs muted">Affiliate AI Studio • MVP tahap 1 • Dibuat untuk membantu produksi konten affiliate.</footer>
      </div>
    </main>
  );
}
