// Sarvam REST calls for Board Padho, as described in the day-1 facts.
// The key comes from SARVAM_API_KEY. It is sent only in the header and never logged.

const BASE = "https://api.sarvam.ai";

function key() {
  const k = process.env.SARVAM_API_KEY;
  if (!k) throw new Error("SARVAM_API_KEY is not set");
  return k;
}

async function call(path, init = {}) {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { "api-subscription-key": key(), ...(init.headers || {}) },
  });
  if (!res.ok) throw new Error(`${init.method || "GET"} ${path} -> ${res.status}: ${await res.text()}`);
  return res;
}

// Document AI: start a parse job, wait for it, return the results JSON.
export async function readBoard(bytes, name) {
  const form = new FormData();
  form.append("file", new Blob([bytes]), name);
  form.append("language", "kn-IN");
  form.append("output_format", "md");
  const { job_id } = await (await call("/doc-ai/v1/job/parse", { method: "POST", body: form })).json();
  for (;;) {
    const { status } = await (await call(`/doc-ai/v1/job/${job_id}/status`)).json();
    if (status === "completed" || status === "partially_completed") break;
    if (status === "failed" || status === "rejected") throw new Error(`Document AI job ${job_id} ${status}`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  return (await call(`/doc-ai/v1/job/${job_id}/results`)).json();
}

// Bulbul v4 Flash: say a Kannada word, return WAV bytes.
export async function sayWord(text) {
  const res = await call("/text-to-speech", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      language_code: "kn-IN",
      model: "bulbul:v4-flash",
      speaker: "hamsa_kn_narration",
    }),
  });
  const { audios } = await res.json();
  return Buffer.from(audios[0], "base64");
}

// Saaras v4: transcribe a recording, return the transcript.
export async function hearWord(bytes, name, lang = "hi-IN") {
  const form = new FormData();
  form.append("file", new Blob([bytes]), name);
  form.append("model", "saaras:v4");
  form.append("mode", "verbatim");
  form.append("language_code", lang);
  const { transcript } = await (await call("/speech-to-text", { method: "POST", body: form })).json();
  return transcript;
}
