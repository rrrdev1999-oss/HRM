import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
});

export const createAppointment = (payload) => api.post("/appointments", payload).then((r) => r.data);
export const submitContact = (payload) => api.post("/contact", payload).then((r) => r.data);
export const subscribeNewsletter = (email) => api.post("/newsletter", { email }).then((r) => r.data);

export async function streamChat({ sessionId, message, onDelta, onDone }) {
  const res = await fetch(`${API}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, message }),
  });
  if (!res.ok || !res.body) throw new Error("chat failed");

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";
    for (const chunk of parts) {
      if (!chunk) continue;
      // A frame may have multiple lines like "event: X\ndata: Y"
      const lines = chunk.split("\n");
      let dataParts = [];
      let isDone = false;
      for (const raw of lines) {
        if (raw.startsWith("event:")) {
          if (raw.slice(6).trim() === "done") isDone = true;
        } else if (raw.startsWith("data:")) {
          let d = raw.slice(5);
          if (d.startsWith(" ")) d = d.slice(1);
          dataParts.push(d);
        }
      }
      const data = dataParts.join("\n");
      if (data === "[DONE]" || isDone) {
        onDone?.();
      } else if (data.length > 0) {
        onDelta?.(data);
      }
    }
  }
  onDone?.();
}
