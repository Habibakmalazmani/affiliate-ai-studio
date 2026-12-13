"use client";

import React, { useEffect, useState } from "react";

interface FormState {
  product: string;
  category: string;
  hook: string;
  script: string;
}

interface ContentResult {
  product: string;
  category: string;
  hook: string;
  script: string;
  caption: string;
}

interface HistoryItem extends ContentResult {
  id: string;
  createdAt: string;
}

const HISTORY_STORAGE_KEY = "affiliate-studio-history";
const SAMPLE_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export default function HomePage() {
  const [form, setForm] = useState<FormState>({
    product: "",
    category: "Aksesori",
    hook: "",
    script: "",
  });

  const [result, setResult] = useState<ContentResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isRenderingVideo, setIsRenderingVideo] = useState<boolean>(false);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [notice, setNotice] = useState<string>(
    "Isi detail produk lalu buat konsep konten untuk mulai membuat video otomatis."
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setHistory(parsed);
        }
      }
    } catch {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  const handleGenerateConcept = (e: React.FormEvent) => {
    e.preventDefault();

    const product = form.product.trim() || "Produk Affiliate";
    const category = form.category.trim() || "Umum";
    const hook =
      form.hook.trim() ||
      `Lagi cari ${product} yang bikin aktivitas harian makin praktis? Cek detailnya sebelum kehabisan.`;
    const script =
      form.script.trim() ||
      `Kenalan sama ${product} (${category}). Mulai dari desain, fungsi utama, sampai keunggulan pemakaian harian—durasi 8-10 detik | CTA: Cek detail, ulasan, dan harga terbaru di keranjang kuning.`;

    const caption = `${product} — ${hook} Cek detail dan ulasan produk sebelum membeli. Klik keranjang kuning untuk melihat harga terbaru.\n\n#TikTokAffiliate #RacunTikTok #RekomendasiProduk #BelanjaTikTok #${category.replace(/\s+/g, "")}`;

    const nextResult: ContentResult = {
      product,
      category,
      hook,
      script,
      caption,
    };

    setResult(nextResult);
    setVideoUrl("");

    const nextHistory: HistoryItem[] = [
      {
        ...nextResult,
        id: `${Date.now()}`,
        createdAt: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...history,
    ].slice(0, 10);

    setHistory(nextHistory);

    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
    } catch {
      // Abaikan jika gagal menyimpan ke localStorage
    }

    setNotice("Konsep konten berhasil dibuat. Klik 'Buat video otomatis' untuk memproses video.");
  };

  const generateAutoVideo = async () => {
    if (!result) return;
    setIsRenderingVideo(true);
    setVideoUrl("");
    setNotice("Mengirim permintaan ke /api/generate-video (fal.ai)...");

    try {
      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: result.product,
          hook: result.hook,
          script: result.script,
          category: form.category,
        }),
      });

      const data = await res.json();
      setVideoUrl(data?.videoUrl || SAMPLE_VIDEO_URL);

      if (!res.ok) {
        setNotice(
          data?.error ||
            "Permintaan video mengalami kendala; menampilkan video pratinjau."
        );
      } else {
        setNotice(data?.message || "Proses video selesai.");
      }
    } catch {
      setVideoUrl(SAMPLE_VIDEO_URL);
      setNotice("Gagal menghubungi /api/generate-video. Menampilkan video pratinjau.");
    } finally {
      setIsRenderingVideo(false);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Teks berhasil disalin ke clipboard.");
    } catch {
      setNotice("Tidak bisa menyalin otomatis. Silakan salin manual.");
    }
  };

  const removeHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Abaikan jika gagal menghapus localStorage
    }
    setNotice("Riwayat konsep berhasil dihapus.");
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 font-bold text-white">
              AI
            </div>
            <div>
              <div className="font-bold tracking-wide text-white">
                Affiliate AI Studio
              </div>
              <div className="text-xs text-slate-400">
                Konsep Konten & Pembuat Video Otomatis
              </div>
            </div>
          </div>
          <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300">
            Next.js + fal.ai
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm text-slate-200">
          {notice}
        </div>

        <section className="mb-8 grid gap-6 md:grid-cols-2">
          <form
            onSubmit={handleGenerateConcept}
            className="space-y-4 rounded-3xl border border-violet-500/20 bg-slate-900 p-6"
          >
            <div className="mb-2 flex items-center gap-2 text-lg font-semibold text-white">
              <span>Buat Konsep Konten</span>
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Nama Produk
              </label>
              <input
                type="text"
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
                placeholder="Contoh: Case hp"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Kategori
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Contoh: Aksesori"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Hook Pembuka
              </label>
              <input
                type="text"
                value={form.hook}
                onChange={(e) => setForm({ ...form, hook: e.target.value })}
                placeholder="Contoh: Case dengan bahan premium."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Naskah / Script Video
              </label>
              <textarea
                rows={4}
                value={form.script}
                onChange={(e) => setForm({ ...form, script: e.target.value })}
                placeholder="Tulis alur review singkat, keunggulan produk, dan CTA..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
            >
              Buat Konsep Konten
            </button>
          </form>

          <div className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                Hasil & Video Otomatis
              </h2>
              {result && (
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                  {result.category}
                </span>
              )}
            </div>

            {result ? (
              <>
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm leading-relaxed text-slate-200">
                  <div className="mb-1 font-semibold text-white">
                    {result.product}
                  </div>
                  <p className="mb-2 text-slate-300">{result.hook}</p>
                  <p className="text-slate-400">{result.script}</p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">
                      Caption TikTok
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(result.caption)}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-200 hover:bg-slate-700"
                    >
                      Salin
                    </button>
                  </div>
                  <p className="whitespace-pre-line text-sm text-slate-300">
                    {result.caption}
                  </p>
                </div>

                <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-white">
                      Video otomatis
                    </span>
                    <button
                      type="button"
                      onClick={generateAutoVideo}
                      disabled={isRenderingVideo}
                      className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isRenderingVideo ? "Memproses..." : "Buat video otomatis"}
                    </button>
                  </div>

                  {videoUrl ? (
                    <video
                      key={videoUrl}
                      src={videoUrl}
                      controls
                      playsInline
                      className="aspect-video w-full rounded-xl bg-black object-contain"
                    />
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/60 px-4 text-center text-xs text-slate-400">
                      {isRenderingVideo
                        ? "Sedang mengirim permintaan ke /api/generate-video..."
                        : `Klik "Buat video otomatis" untuk menghasilkan video bagi produk: ${result.product}.`}
                    </div>
                  )}

                  <p className="text-xs text-slate-400">
                    Periksa harga, spesifikasi, manfaat, dan klaim produk berdasarkan informasi penjual sebelum mengunggah.
                  </p>
                </div>
              </>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-950/60 px-6 text-center text-sm text-slate-400">
                Belum ada konsep konten. Isi form di sebelah kiri lalu klik &ldquo;Buat Konsep Konten&rdquo;.
              </div>
            )}
          </div>
        </section>

        {history.length > 0 && (
          <section className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                Riwayat Konsep ({history.length})
              </h2>
              <button
                type="button"
                onClick={removeHistory}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 text-xs text-slate-300 hover:bg-slate-700"
              >
                Hapus Riwayat
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setResult(item);
                    setVideoUrl("");
                    setNotice(`Memuat konsep "${item.product}".`);
                  }}
                  className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-left transition hover:border-violet-500/40"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{item.category}</span>
                    <span>{item.createdAt}</span>
                  </div>
                  <div className="mt-1 font-semibold text-white">
                    {item.product}
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs text-slate-300">
                    {item.hook}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
