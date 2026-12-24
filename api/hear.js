// Saaras check for one spoken Kannada word. The key stays on the server.
import { hearWord } from "../sarvam.mjs";

const MAX_BYTES = 2_000_000;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BYTES) return res.status(413).json({ error: "recording too long" });
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  if (!bytes.length) return res.status(400).json({ error: "no audio" });

  const ext = /audio\/(\w+)/.exec(req.headers["content-type"] || "")?.[1] || "webm";
  try {
    const transcript = await hearWord(bytes, "say." + ext, "kn-IN");
    return res.status(200).json({ transcript });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
