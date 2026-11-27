import express from "express";
import cors from "cors";
import { Innertube } from "youtubei.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

const yt = await Innertube.create({
  lang: "pt",
  location: "BR",
  retrieve_player: false,
});

app.get("/api/search", async (req, res) => {
  try {
    const query = (req.query.q || "").trim();
    if (!query) {
      return res.status(400).json({ error: "Parâmetro 'q' é obrigatório" });
    }

    const results = await yt.search(query);
    const videos = [];

    for (const item of results.videos || []) {
      const id = item.id || item.video_id || "";
      const title =
        item.title?.text ||
        item.title?.runs?.map((r) => r.text).join("") ||
        item.title?.toString() ||
        "";

      if (!id || !title) continue;

      const isShort =
        item.type === "ReelItem" ||
        item.type === "ShortsLockupView" ||
        item.is_short === true;

      videos.push({
        id,
        title,
        channel:
          item.author?.name ||
          item.channel?.name ||
          item.short_author?.name ||
          "",
        views:
          item.view_count?.text ||
          item.short_view_count?.text ||
          "",
        duration: item.duration?.text || "",
        published: item.published?.text || "",
        thumbnail:
          item.thumbnails?.[0]?.url ||
          item.thumbnail?.[0]?.url ||
          "",
        isShort,
      });
    }

    res.json({ query, count: videos.length, results: videos });
  } catch (err) {
    console.error("Erro na busca InnerTube:", err);
    res.status(500).json({ error: "Falha ao buscar no YouTube" });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor VYRO rodando em http://localhost:${PORT}`);
});
