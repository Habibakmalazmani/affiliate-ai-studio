  const generateAutoVideo = async () => {
    if (!result) return;
    setIsRenderingVideo(true);
    setVideoUrl("");
    setNotice("Mengirim permintaan ke /api/generate-video (fal.ai)...");

    const fallbackVideo =
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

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
      setVideoUrl(data?.videoUrl || fallbackVideo);

      if (!res.ok) {
        setNotice(
          data?.error ||
            "Permintaan video gagal diproses; menampilkan video pratinjau."
        );
      } else {
        setNotice(data?.message || "Proses video selesai.");
      }
    } catch {
      setVideoUrl(fallbackVideo);
      setNotice("Gagal menghubungi /api/generate-video. Menampilkan video pratinjau.");
    } finally {
      setIsRenderingVideo(false);
    }
  };
