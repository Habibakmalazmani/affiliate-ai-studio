import { NextRequest, NextResponse } from "next/server";

const FALLBACK_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const product = String(body?.product || "produk affiliate").trim();
    const hook = String(body?.hook || "").trim();
    const script = String(body?.script || "").trim();
    const category = String(body?.category || "").trim();

    const falKey = process.env.FAL_KEY;

    if (!falKey) {
      return NextResponse.json({
        videoUrl: FALLBACK_VIDEO_URL,
        mode: "fallback-no-key",
        message:
          "FAL_KEY belum terbaca di server Vercel. Menampilkan video pratinjau.",
      });
    }

    const prompt = [
      "Vertical 9:16 short TikTok affiliate promo video.",
      category ? `Category: ${category}.` : "",
      `Product: ${product}.`,
      hook ? `Hook: ${hook}.` : "",
      script ? `Scene flow: ${script}.` : "",
      "Clean lighting, sharp product focus, dynamic camera motion, no watermark.",
    ]
      .filter(Boolean)
      .join(" ");

    const response = await fetch("https://fal.run/fal-ai/fast-svd", {
      method: "POST",
      headers: {
        Authorization: `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        aspect_ratio: "9:16",
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage =
        data?.detail ||
        data?.message ||
        `Permintaan ke fal.ai gagal (status ${response.status}).`;

      return NextResponse.json(
        {
          error: errorMessage,
          videoUrl: FALLBACK_VIDEO_URL,
          mode: "fallback-error",
          message: `${errorMessage} Menampilkan video pratinjau.`,
        },
        { status: 502 }
      );
    }

    const generatedUrl =
      data?.video?.url ||
      (Array.isArray(data?.videos) ? data.videos[0]?.url : null) ||
      data?.output?.url ||
      data?.url ||
      null;

    return NextResponse.json({
      videoUrl: generatedUrl || FALLBACK_VIDEO_URL,
      mode: generatedUrl ? "fal-ai" : "fallback-no-url",
      message: generatedUrl
        ? "Video AI berhasil dibuat melalui fal.ai."
        : "Respons diterima dari fal.ai tanpa URL video; menampilkan video pratinjau.",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan pada server.";

    return NextResponse.json(
      {
        error: message,
        videoUrl: FALLBACK_VIDEO_URL,
        mode: "fallback-error",
        message: `${message} Menampilkan video pratinjau.`,
      },
      { status: 500 }
    );
  }
}
