const express = require("express");

const app = express();

// Acepta JSON, texto plano y form-urlencoded (por si el dispositivo no manda JSON)
app.use(express.json({ limit: "2mb" }));
app.use(express.text({ type: "*/*", limit: "2mb" })); // fallback para payloads no-JSON
app.use(express.urlencoded({ extended: true }));

// Log simple por request (útil para ver si llega algo)
app.use((req, res, next) => {
  const ts = new Date().toISOString();
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket.remoteAddress;

  console.log(`[${ts}] ${req.method} ${req.path} ip=${ip}`);
  next();
});

app.get("/", (req, res) => {
  res.status(200).json({ ok: true, service: "attendance-webhook-test" });
});

app.get("/ping", (req, res) => {
  res.status(200).send("pong");
});

// Endpoint para recibir marcajes (prueba)
app.post("/webhook", (req, res) => {
  const ts = new Date().toISOString();

  // Si vino JSON, req.body será objeto; si no, será string o un objeto de urlencoded
  const contentType = req.headers["content-type"] || "unknown";

  console.log(`[${ts}] --- WEBHOOK RECEIVED ---`);
  console.log(`content-type: ${contentType}`);

  // Headers (ojo: puede venir mucha data; para prueba está bien)
  console.log("headers:", req.headers);

  // Body
  console.log("body:", req.body);

  // Respuesta simple
  res.status(200).json({ received: true, at: ts });
});

// Importante en Render: escuchar en process.env.PORT
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
});
