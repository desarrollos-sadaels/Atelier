import { z } from "zod";

export const MIN_INSIGHTS = 3;
export const MAX_INSIGHTS = 5;

/**
 * Esquema que se le manda al modelo como salida estructurada.
 *
 * OJO: no agregar `.min()` / `.max()` / `.length()` acá. Zod los traduce a
 * `minItems` / `maxItems` (o `minLength`, `minimum`, …) en el JSON Schema, y
 * la salida estructurada de Anthropic rechaza esos keywords con un 400 — el
 * panel de Learnings fallaba en cada intento por eso. La cantidad se pide en
 * las instrucciones y se acota después con `normalizeInsights`.
 */
export const InsightSchema = z.object({
  insights: z.array(
    z.object({
      title: z.string().describe("Título corto del insight, 3 a 6 palabras."),
      detail: z
        .string()
        .describe("Una oración que explica el insight y cita el número que lo respalda."),
    }),
  ),
});

export type CampaignInsight = z.infer<typeof InsightSchema>["insights"][number];

/** Descarta insights vacíos y recorta al máximo que muestra el panel. */
export function normalizeInsights(insights: CampaignInsight[]): CampaignInsight[] {
  return insights
    .map((i) => ({ title: i.title.trim(), detail: i.detail.trim() }))
    .filter((i) => i.title && i.detail)
    .slice(0, MAX_INSIGHTS);
}
