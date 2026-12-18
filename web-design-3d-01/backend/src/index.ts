import * as dotenv from "dotenv";
dotenv.config({ quiet: true });

import express from "express";
import helmet from "helmet";
import { espaciosRouter } from "./routes/espacios";
import { contactoRouter } from "./routes/contacto";

const app = express();
const PUERTO = Number(process.env.PORT) || 5011;

app.use(helmet());
app.use(express.json({ limit: "20kb" }));

app.get("/api/salud", (_req, res) => { res.json({ ok: true }); });
app.use("/api/espacios", espaciosRouter);
app.use("/api/contacto", contactoRouter);

app.use((_req, res) => { res.status(404).json({ error: "No encontrado" }); });

app.listen(PUERTO, "localhost", () => {
  console.log(`[api] escuchando en http://localhost:${PUERTO}`);
});
