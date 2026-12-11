import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { InsightSchema, MAX_INSIGHTS, normalizeInsights } from "../src/lib/meta/learnings-schema.ts";

// Keywords de validación que la salida estructurada de Anthropic rechaza con 400.
const UNSUPPORTED = ["minItems", "maxItems", "minLength", "maxLength", "minimum", "maximum", "multipleOf"];

test("el esquema que va al modelo no lleva keywords que Anthropic rechaza", () => {
  const json = JSON.stringify(z.toJSONSchema(InsightSchema));
  for (const keyword of UNSUPPORTED) {
    assert.ok(!json.includes(`"${keyword}"`), `el esquema no debe incluir ${keyword}`);
  }
});

test("normalizeInsights recorta al máximo y descarta los vacíos", () => {
  const many = Array.from({ length: 8 }, (_, i) => ({ title: ` T${i} `, detail: `D${i}` }));
  const out = normalizeInsights(many);
  assert.equal(out.length, MAX_INSIGHTS);
  assert.deepEqual(out[0], { title: "T0", detail: "D0" });
  assert.deepEqual(normalizeInsights([{ title: " ", detail: "x" }, { title: "a", detail: "" }]), []);
});
