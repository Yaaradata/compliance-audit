/**
 * UK Board v2 — smoke render of every section on every tab and every drawer, per persona, checking no
 * banned or broken text reaches the screen. Run: npx tsx --test components/UKBoard/v2/smoke.test.tsx
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { PERSONA_VIEWS, sectionsOf, type PersonaId } from "@/lib/ukboard/v2/personaViews";
import { StoreProvider } from "./store";
import { DrawerContext } from "./drawerContext";
import { renderSection } from "./sections";
import BoardDrawer from "./BoardDrawer";
import { CONTROLS, INCIDENTS, LEVEL1 } from "@/lib/ukboard/v2/registers";
import { MEASURES } from "@/lib/ukboard/v2/boardStore";

const api = { openKey: null, open: () => {}, close: () => {} };
const wrap = (persona: PersonaId, node: React.ReactNode) =>
  renderToStaticMarkup(
    <StoreProvider persona={persona}>
      <DrawerContext.Provider value={api}>{node}</DrawerContext.Provider>
    </StoreProvider>,
  );

test("every section renders for every persona", () => {
  for (const [p, v] of Object.entries(PERSONA_VIEWS)) {
    for (const t of v.tabs)
      for (const s of sectionsOf(t)) {
        const html = wrap(p as PersonaId, renderSection(s));
        assert.ok(html.length > 20, `${p}/${t.id}/${s} empty`);
        for (const bad of ["Level 0", "undefined", "NaN", "Top risks", "Emerging risks", "Obligatory", "Nothing is sent", "History (0)"]) assert.ok(!html.includes(bad), `${p}/${t.id}/${s} shows "${bad}"`);
      }
  }
});

test("every drawer renders", () => {
  const keys = [...LEVEL1.map((r) => `l1:${r.id}`), ...CONTROLS.map((c) => `control:${c.id}`), ...INCIDENTS.map((i) => `incident:${i.id}`), ...MEASURES.map((m) => `metric:${m.id}`), "pack", "config", "controls", "metrics", "decision:1", "decision:2", "decision:3", "removed", "restriction", "event:e-r03", "event:e-117", "call:D1", "call:D2", "call:D3", "owner:Head of Financial Crime"];
  for (const p of ["board", "chair", "cro"] as PersonaId[])
    for (const k of keys) {
      const html = wrap(p, <BoardDrawer drawerKey={k} onClose={() => {}} />);
      assert.ok(html.length > 50, `${p} ${k} empty`);
      for (const bad of ["undefined", "NaN", "Level 0", "Level 2", "Level 3"]) assert.ok(!html.includes(bad), `${p} ${k} shows "${bad}"`);
      if (k.startsWith("metric:") && !k.endsWith("u-growth") && !["u-hltv", "u-cet1", "u-climate"].some((x) => k.endsWith(x))) assert.ok(html.includes("Path to green"), `${k} has no path to green`);
    }
});
