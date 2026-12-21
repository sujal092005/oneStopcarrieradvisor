import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, name: "oscar-server" });
});

// Future-ready: add routes under /api/*
app.get("/api/ping", (_req, res) => {
  res.json({ pong: true, ts: Date.now() });
});

const port = process.env.PORT ? Number(process.env.PORT) : 5050;
app.listen(port, () => {
  console.log(`OSCAR server listening on http://localhost:${port}`);
});

