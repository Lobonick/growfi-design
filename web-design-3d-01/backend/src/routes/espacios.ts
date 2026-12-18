import { Router } from "express";
import { CODIGOS_IDIOMA, espaciosEn, type CodigoIdioma } from "../datos/espacios";

export const espaciosRouter = Router();

// GET /api/espacios?idioma=en  (es por defecto)
espaciosRouter.get("/", (req, res) => {
  const pedido = String(req.query.idioma ?? "es") as CodigoIdioma;
  const idioma = CODIGOS_IDIOMA.includes(pedido) ? pedido : "es";
  res.json({ idioma, espacios: espaciosEn(idioma) });
});
