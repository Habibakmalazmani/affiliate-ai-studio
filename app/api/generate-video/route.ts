import { NextRequest, NextResponse } from "next/server";

const FALLBACK_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

// Ganti endpoint model sesuai model aktif di fal.ai (misalnya image-to-video / text-to-video)
const IMAGE_TO_VIDEO_MODEL = "fal-ai/kling-video/v1.6/pro/image-to-video";
const TEXT_TO_VIDEO_MODEL = "fal-ai/kling-video/v1.6/pro/text-to-video";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const product = String(body?.product || "produk affiliate").trim();
    const hook = String(body?.hook || "").trim();
    const script = String(body?.script || "").trim();
    const category = String(body?.category || "").trim();
    const imageUrl = String(body?.imageUrl || "").trim();

    const falKey = process.env.FAL_KEY;

    if (!falKey) {
      return NextResponse.json(
        {
          error: "FAL_KEY belum terbaca di server Vercel.",
          videoUrl: FALLBACK_VIDEO_URL,
          mode: "fallback-no-key",
          message:
            "FAL_KEY belum terbaca di server Vercel. Menampilkan video pratinjau.",
        },
        { status: 200 }
      );
    }

    const prompt = [
      "Vertical 9:16 short TikTok affiliate promo video.",
      category ? `Category: ${category}.` : "",
      `Product: ${product}.`,
      hook ? `Hook: ${hook}.` : "",
      script ? `Scene flow: ${script}.` : "",
      "Clean lighting, sharp product focus, smooth camera motion, no watermark.",
    ]
      .filter(Boolean)
      .join(" ");

    const hasImage = Boolean(imageUrl);
    const endpoint = hasImage ? IMAGE_TO_VIDEO_MODEL : TEXT_TO_VIDEO_MODEL;

    const payload: Record<string, unknown> = hasImage
      ? {
          prompt,
          image_url: imageUrl,
          duration: "5",
          aspect_ratio: "9:16",
        }
      : {
          prompt,
          duration: "5",
          aspect_ratio: "9:16",
        };

    const response = await fetch(`https://fal.run/${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Key ${falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail =
        typeof data?.detail === "string"
          ? data.detail
          : Array.isArray(data?.detail)
          ? data.detail.map((d: { msg?: string }) => d?.msg || "").join("; ")
          : data?.message || `Status ${response.status}`;

      return NextResponse.json(
        {
          error: detail,
          videoUrl: FALLBACK_VIDEO_URL,
          mode: "fallback-error",
          message: `fal.ai (${endpoint}) error: ${detail}. Menampilkan video pratinjau.`,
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
        ? `Video AI berhasil dibuat via ${endpoint}!`
        : `Respons diterima dari ${endpoint} tanpa URL video; menampilkan video pratinjau.`,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan pada server.";

    return NextResponse.json(
      {
        error: message,
        videoUrl: FALLBACK_VIDEO_URL,
        mode: "fallback-error",
        message: `Error server: ${message}. Menampilkan video pratinjau.`,
      },
      { status: 500 }
    );
  }
}
