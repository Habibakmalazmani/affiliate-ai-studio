import { NextRequest, NextResponse } from "next/server";

const FALLBACK_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const product = String(body?.product || "produk affiliate").trim();
    const hook = String(body?.hook || "").trim();
    const category = String(body?.category || "").trim();

    const falKey = process.env.FAL_KEY;
    const prompt = `Vertical 9:16 short TikTok affiliate promo video for ${
      category ? category + " - " : ""
    }${product}. Hook: ${hook}. Clean lighting, product focus, no watermark.`;

    if (!falKey) {
      return NextResponse.json({
        videoUrl: FALLBACK_VIDEO_URL,
        mode: "fallback-no-key",
        message: "FAL_KEY belum terbaca di server. Menampilkan video pratinjau.",
      });
    }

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

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.detail || data?.message || "Permintaan ke fal.ai gagal.",
          videoUrl: FALLBACK_VIDEO_URL,
          mode: "fallback-error",
        },
        { status: 502 }
      );
    }

    const generatedUrl =
      data?.video?.url ||
      (Array.isArray(data?.videos) ? data.videos[0]?.url : null) ||
      data?.url;

    return NextResponse.json({
      videoUrl: generatedUrl || FALLBACK_VIDEO_URL,
      mode: generatedUrl ? "fal-ai" : "fallback-no-url",
      message: generatedUrl
        ? "Video AI berhasil dibuat melalui fal.ai."
        : "Respons diterima, menampilkan video cadangan.",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json(
      {
        error: message,
        videoUrl: FALLBACK_VIDEO_URL,
        mode: "fallback-error",
      },
      { status: 500 }
    );
  }
}
