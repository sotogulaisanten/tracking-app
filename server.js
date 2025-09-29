const express = require("express");
const fetch = require("node-fetch");
const app = express();
const port = process.env.PORT || 3000;

// ---- Skip ngrok browser warning + set custom User-Agent ----
app.use((req, res, next) => {
  res.setHeader("ngrok-skip-browser-warning", "true");
  res.setHeader("User-Agent", "custom-tracker");
  next();
});

// Simpan log tracking di memory (kalau serius pakai DB)
const trackingLogs = {};

// Redirect root (/) langsung ke /tes
app.get("/", (req, res) => {
  res.redirect("/tes");
});

// Tracking endpoint pakai custom link
app.get("/:customLink", async (req, res) => {
  const customLink = req.params.customLink;
  const ip =
    req.headers["x-forwarded-for"] ||
    req.socket.remoteAddress ||
    "unknown";

  // Ambil info lokasi dari ip-api
  let geoData = {};
  try {
    const geoRes = await fetch(`http://ip-api.com/json/${ip}`, {
      headers: { "User-Agent": "custom-tracker" }, // juga bisa set di sini kalau perlu
    });
    geoData = await geoRes.json();
  } catch (err) {
    console.error("❌ Gagal ambil lokasi:", err.message);
  }

  if (!trackingLogs[customLink]) trackingLogs[customLink] = [];
  trackingLogs[customLink].push({
    ip,
    location: {
      country: geoData.country || "",
      region: geoData.regionName || "",
      city: geoData.city || "",
      lat: geoData.lat || "",
      lon: geoData.lon || "",
    },
    timestamp: new Date().toISOString(),
  });

  console.log(`✅ Log: ${ip} buka /${customLink}`);

  // Redirect ke Instagram (atau halaman lain)
  res.redirect("https://www.instagram.com/second_vintagestyle/");
});

// Endpoint untuk lihat log
app.get("/logs/:customLink", (req, res) => {
  const link = req.params.customLink;
  res.json(trackingLogs[link] || []);
});

app.listen(port, () => {
  console.log(`🚀 Server jalan di http://localhost:${port}`);
});
