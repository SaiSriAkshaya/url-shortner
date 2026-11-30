const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

mongoose
  .connect("mongodb://127.0.0.1:27017/urlshortener")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

const urlSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  originalUrl: { type: String, required: true },
  clicks: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});
const Url = mongoose.model("Url", urlSchema);

// makes a random 7-character code like "aB3x9Kq"
const CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
function makeCode(length = 7) {
  const bytes = crypto.randomBytes(length);
  return Array.from(bytes, (b) => CHARS[b % CHARS.length]).join("");
}

// 1. Create a short link
app.post("/shorten", async (req, res) => {
  const { url } = req.body;
  try {
    new URL(url); // throws if the link is not valid
  } catch {
    return res.status(400).json({ error: "Invalid URL" });
  }

  // try a few times in case the random code is already taken
  for (let i = 0; i < 5; i++) {
    const code = makeCode();
    try {
      await Url.create({ code, originalUrl: url });
      return res.json({ code, shortUrl: `${BASE_URL}/${code}` });
    } catch (err) {
      if (err.code !== 11000) return res.status(500).json({ error: "Server error" });
    }
  }
  res.status(500).json({ error: "Could not generate a code" });
});

// 2. See stats for a link
app.get("/stats/:code", async (req, res) => {
  const doc = await Url.findOne({ code: req.params.code });
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json({
    code: doc.code,
    originalUrl: doc.originalUrl,
    clicks: doc.clicks,
    createdAt: doc.createdAt,
  });
});

// 3. Open a short link: count the click and redirect
app.get("/:code", async (req, res) => {
  const doc = await Url.findOneAndUpdate(
    { code: req.params.code },
    { $inc: { clicks: 1 } }
  );
  if (!doc) return res.status(404).send("Link not found");
  res.redirect(doc.originalUrl);
});

app.listen(PORT, () => console.log(`Server running on ${BASE_URL}`));
