import { Router } from "express";
import { promises as fs } from "node:fs";
import path from "node:path";

// Solicitudes de visita. Para la muestra se guardan en un JSON local
// (backend/datos-locales, ignorado por git); en producción irían a la BD.
const CARPETA = path.resolve(__dirname, "../../datos-locales");
const ARCHIVO = path.join(CARPETA, "solicitudes.json");

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const contactoRouter = Router();

contactoRouter.post("/", async (req, res) => {
  const { nombre, correo, mensaje } = req.body ?? {};
  if (typeof nombre !== "string" || nombre.trim().length < 2 || nombre.length > 120) {
    return res.status(400).json({ error: "Indica tu nombre." });
  }
  if (typeof correo !== "string" || !CORREO.test(correo) || correo.length > 160) {
    return res.status(400).json({ error: "El correo no es válido." });
  }
  const texto = typeof mensaje === "string" ? mensaje.slice(0, 1000) : "";

  await fs.mkdir(CARPETA, { recursive: true });
  let lista: unknown[] = [];
  try { lista = JSON.parse(await fs.readFile(ARCHIVO, "utf8")); } catch { /* primera vez */ }
  lista.push({ nombre: nombre.trim(), correo, mensaje: texto, fecha: new Date().toISOString() });
  await fs.writeFile(ARCHIVO, JSON.stringify(lista, null, 2));

  res.status(201).json({ ok: true });
});
