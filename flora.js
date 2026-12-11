/* Clairève · flora.js — the holding page's wisteria and blossom cursor.
   Ported unchanged from the local prototype (mockup/v2/motion.js, sections 3c and 4: D69/D85
   wisteria drawn as SVG by code, no image asset; D93 five-petal blossom cursor). The only change:
   the card itself is an obstacle, so the racemes frame it and never cover the wordmark.
   No network requests, no storage, no tracking. Reduced motion: still; touch: native cursor. */
(function () {
  "use strict";
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------- 3c. Weeping willow fronds (D63, D65, D66) ----------
     Markup: <div class="willow" data-willow data-side="left|right|both|across" data-seed="7" aria-hidden="true"></div>
     as the first child of a section that holds a .wrap. The fronds are drawn here as SVG
     (no image asset). D66: the tree reads the section itself: every heading, paragraph, form and
     image is measured, and a strand may hang only until it comes within a clear margin of the
     first one below it. Where the space is empty it falls long, almost to the end of the section;
     over text it stays a short fringe in the top padding. Strands are spaced evenly, longest at
     the page edge and shortening inward, and always lean toward the nearer page edge.
       left | right  one cluster in that side's empty margin
       both          a cluster on each side (Our House)
       across        one canopy from edge to edge: long at both sides, a short fringe over the
                     text between
     data-plant="wisteria" (D69) draws a wisteria curtain instead (Correspondence), see drawWisteria.
     D65 (performance): the SVG is drawn once, measured, then baked into image "bundles"
     (neighbouring strands, back and front plane apart). Each bundle is cut into three nested
     tiers. A slow CSS breeze, blowing one way across the page, skews each tier from its top
     edge, lower tiers a little later and further, so tips trail roots and the gust travels
     across the tree. Compositor transforms only: no per-frame script, no repaint, no reaction
     to scroll or mouse. Paused off screen. Reduced motion: still. */
  const willowStages = Array.from(document.querySelectorAll("[data-willow]"));

  if (willowStages.length) {
    const SVG_NS = "http://www.w3.org/2000/svg";
    const INK = "#414B3D";
    const SAGE = "#56634F";
    const SOFT = "#5B6454";
    const IVORY = "#F1E9DA";
    const SEGMENTS = 6;
    const TIERS = 3;
    const BIN = 110; // px of page per bundle: neighbouring strands move together
    const SHADOW = { dx: 5, dy: 9, blur: 3.5, pad: 24 };
    const OBSTACLES = ".card,h2,h3,h4,p,li,form,figure,img,button,input";
    const serializer = new XMLSerializer();

    const rng = (seed) => {
      let s = seed >>> 0 || 1;
      return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    const el = (name, attrs) => {
      const node = document.createElementNS(SVG_NS, name);
      for (const k in attrs) node.setAttribute(k, attrs[k]);
      return node;
    };
    const leafPath = (l, w) =>
      `M0 0C${(w * 0.95).toFixed(2)} ${(l * 0.22).toFixed(2)} ${(w * 0.72).toFixed(2)} ${(l * 0.72).toFixed(2)} 0 ${l.toFixed(2)}` +
      `C${(-w * 0.55).toFixed(2)} ${(l * 0.7).toFixed(2)} ${(-w * 0.85).toFixed(2)} ${(l * 0.24).toFixed(2)} 0 0Z`;
    const clamp01 = (v) => Math.max(0, Math.min(1, v));

    /* The wisteria's pinnate leaves and hanging racemes. */
    function makeFlora(rand, fx) {
      const EDGE = "#9C8E74";
      const PETAL = ["#FDFBF6", "#FBF6EC", "#F9F5F6", "#FCF8F0", "#F9F3E7"];
      const SHADE = ["#DED1B9", "#D9CCB6", "#D8CDD3", "#E0D4BE", "#D6C8AE"];
      const BUD = "#DAD8B6";
      // One tone per leaf (light from the upper left falls on the whole leaf, not leaflet by leaflet).
      const LEAF = ["#4C5747", "#56634F", "#5B6454", "#66735E", "#66735E", "#6E7B62"];
      const STEM = "#5E6A52";
      const R = Math.PI / 180;

      // ---- Leaves ---------------------------------------------------------------------------
      // The rachis of a pinnate leaf: leaves the node at th0 (degrees from straight down; positive
      // leans left) and falls under its own weight, ending droop of the way to hanging.
      const rachis = (len, th0, droop) => {
        const N = 12;
        const pts = [[0, 0, th0]];
        for (let i = 1; i <= N; i++) {
          const th = th0 * (1 - droop * (i / N));
          const [px, py] = pts[i - 1];
          pts.push([px - Math.sin(th * R) * (len / N), py + Math.cos(th * R) * (len / N), th]);
        }
        return pts;
      };
      // One leaflet: ovate with a drawn-out tip, a pale midrib; pointing along rotate(ang).
      const leaflet = (g, px, py, ang, l, fill) => {
        const w = l * (0.23 + rand() * 0.05);
        const lf = el("g", { transform: `translate(${fx(px)} ${fx(py)}) rotate(${ang.toFixed(1)})` });
        lf.appendChild(el("path", {
          d: `M0 0C${fx(w * 0.8)} ${fx(l * 0.06)} ${fx(w * 1.05)} ${fx(l * 0.36)} ${fx(w * 0.82)} ${fx(l * 0.6)}` +
             `C${fx(w * 0.56)} ${fx(l * 0.82)} ${fx(w * 0.16)} ${fx(l * 0.94)} 0 ${fx(l)}` +
             `C${fx(-w * 0.16)} ${fx(l * 0.94)} ${fx(-w * 0.56)} ${fx(l * 0.82)} ${fx(-w * 0.82)} ${fx(l * 0.6)}` +
             `C${fx(-w * 1.05)} ${fx(l * 0.36)} ${fx(-w * 0.8)} ${fx(l * 0.06)} 0 0Z`,
          fill, opacity: (0.84 + rand() * 0.14).toFixed(2)
        }));
        if (l > 7) lf.appendChild(el("path", { d: `M0 ${fx(l * 0.1)}L0 ${fx(l * 0.84)}`, stroke: IVORY, "stroke-width": "0.35", opacity: "0.38" }));
        g.appendChild(lf);
      };
      // One pinnate leaf: four to six pairs angled toward the tip, smaller at both ends, and a terminal leaflet.
      const leaf = (g, pts, size) => {
        const fill = LEAF[Math.floor(rand() * LEAF.length)];
        const N = pts.length - 1;
        g.appendChild(el("path", { d: "M" + pts.map((p) => fx(p[0]) + " " + fx(p[1])).join("L"), fill: "none", stroke: STEM, "stroke-width": fx(0.8 * size), opacity: "0.85", "stroke-linecap": "round" }));
        const at = (t) => {
          const f = t * N;
          const i = Math.min(N - 1, Math.floor(f));
          const u = f - i;
          const a = pts[i];
          const b = pts[i + 1];
          return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
        };
        const pairs = 4 + Math.floor(rand() * 3);
        for (let i = 0; i < pairs; i++) {
          const t = 0.16 + (i / pairs) * 0.78;
          const [px, py, th] = at(t);
          const l = (10.5 + rand() * 2.5) * size * (0.7 + 0.32 * Math.sin(Math.PI * Math.min(1, t + 0.2)));
          [-1, 1].forEach((sd) => leaflet(g, px, py, th + sd * (64 - 20 * t + (rand() - 0.5) * 12), l * (0.9 + rand() * 0.2), fill));
        }
        const [ex, ey, eth] = pts[N];
        leaflet(g, ex, ey, eth + (rand() - 0.5) * 10, (10 + rand() * 2.5) * size * 0.92, fill);
      };

      // ---- Racemes --------------------------------------------------------------------------
      // One hanging raceme: a full cone of small pea flowers, open at the top, closing to buds at the tip.
      const raceme = (g, len, scale, tint) => {
        const lean = (rand() - 0.5) * len * 0.12;
        const sway = (rand() - 0.5) * len * 0.08;
        const pos = (t) => [2 * (1 - t) * t * sway + t * t * lean, t * len];
        const wTop = Math.min(30, 9 + len * 0.11) * scale;
        const [ex, ey] = pos(0.9);
        g.appendChild(el("path", { d: `M0 0Q${fx(sway * 0.9)} ${fx(ey / 2)} ${fx(ex)} ${fx(ey)}`, fill: "none", stroke: "#7C8A68", "stroke-width": "0.5", opacity: "0.6" }));
        const marks = [];
        for (let t = 0.01; t < 1; ) {
          const [cx, cy] = pos(t);
          const width = wTop * (1 - Math.pow(t, 1.7)) + 1;
          const n = t < 0.45 ? 3 : t < 0.78 ? 2 : 1;
          for (let k = 0; k < n; k++) {
            const off = (rand() * 2 - 1) * width * 0.5;
            const f = (1.2 + 4.2 * Math.pow(1 - t, 0.7)) * scale * (0.75 + rand() * 0.45);
            marks.push({ x: cx + off, y: cy + (rand() - 0.5) * 3, f, t, side: off / (width * 0.5 + 0.01) });
          }
          t += (1.1 + 2.4 * (1 - t)) / len;
        }
        // Tip first, so the fuller flowers above overlap the buds below.
        marks.sort((a, b) => b.y - a.y);
        marks.forEach((m) => {
          const f = m.f;
          if (m.t > 0.84) {
            g.appendChild(el("ellipse", { cx: fx(m.x), cy: fx(m.y), rx: fx(f * 0.4), ry: fx(f * 0.72), fill: BUD, stroke: EDGE, "stroke-width": "0.3", "stroke-opacity": "0.6" }));
            return;
          }
          // Light from the upper left: flowers on the right of the cone and lower down sit in shade.
          const shaded = m.side > 0.25 && rand() < 0.55;
          const late = m.t > 0.6;
          const fl = el("g", { transform: `translate(${fx(m.x)} ${fx(m.y)}) rotate(${(m.side * 60 + (rand() - 0.5) * 80).toFixed(0)})` });
          // The banner: a cupped, slightly notched fan facing out and up.
          fl.appendChild(el("path", {
            d: `M0 ${fx(f * 0.15)}C${fx(-f * 1.05)} ${fx(-f * 0.05)} ${fx(-f * 0.85)} ${fx(-f * 1.05)} ${fx(-f * 0.15)} ${fx(-f * 0.9)}` +
               `C${fx(-f * 0.05)} ${fx(-f * 0.97)} ${fx(f * 0.05)} ${fx(-f * 0.97)} ${fx(f * 0.15)} ${fx(-f * 0.9)}C${fx(f * 0.85)} ${fx(-f * 1.05)} ${fx(f * 1.05)} ${fx(-f * 0.05)} 0 ${fx(f * 0.15)}Z`,
            fill: shaded ? SHADE[tint] : PETAL[tint], stroke: EDGE, "stroke-width": late ? "0.35" : "0.25", "stroke-opacity": "0.55"
          }));
          // The keel: a small pouch below the banner, a shade deeper.
          fl.appendChild(el("path", {
            d: `M${fx(-f * 0.42)} ${fx(f * 0.05)}C${fx(-f * 0.35)} ${fx(f * 0.75)} ${fx(f * 0.35)} ${fx(f * 0.75)} ${fx(f * 0.42)} ${fx(f * 0.05)}Z`,
            fill: SHADE[tint], opacity: "0.9"
          }));
          g.appendChild(fl);
        });
      };

      return { rachis, leaf, raceme, PETAL };
    }

    /* Wisteria (D69, refined D72): an old vine along the section's top edge, as if over the cornice
       of an old building. The trunk swags between its holds, swells at knots and has a second stem
       twined round it; young branches leave it sideways and droop under the weight of what they carry.
       Racemes hang from the vine and from those branches, so they start at different heights: open
       pea flowers above closing to buds at the tip, lengths changing in broad drifts across the whole
       width (a few long ones in the middle too, where the text leaves room). Pinnate leaves grow from
       the same nodes as the flowers, arching out and falling under their own weight. Returns the vine
       (still) and the hanging pieces (each with its x and plane) for the same bundling and breeze as
       the willow. Never past room(x), the measured space above the text. */
    // span (D85): draw only a stretch of the vine, from a to b, entering from the outer edge and
    // tapering to a tip inward, with the longest racemes at the outer edge: a corner cluster
    // rather than the full-width curtain. outer is "right" or "left".
    function drawWisteria({ W, H, room, rand, el, phone, span }) {
      const A = span ? Math.max(-30, span.a) : -30;
      const B = span ? Math.min(W + 30, span.b) : W + 30;
      const fromOuter = (x) => (!span ? 1 : clamp01(span.outer === "left" ? (B - x) / (B - A) : (x - A) / (B - A)));
      const taper = (x) => (!span ? 1 : 0.3 + 0.7 * clamp01((span.outer === "left" ? B - x : x - A) / 90));
      const BARK = "#6F604D";
      const BARK_DARK = "#574B3D";
      const BARK_MID = "#8C795F";
      const BARK_LIGHT = "#B4A385";
      const S = phone ? 0.75 : 1;
      const still = [];
      const items = [];
      const fx = (v) => v.toFixed(1);
      const { rachis, leaf, raceme, PETAL } = makeFlora(rand, fx);

      // Smooth value noise along x, 0..1, for density and length.
      const noise = (scale) => {
        const k = [rand() * 6.28, rand() * 6.28, rand() * 6.28];
        return (x) => 0.5 + 0.25 * Math.sin(x / scale + k[0]) + 0.15 * Math.sin(x / (scale * 0.43) + k[1]) + 0.1 * Math.sin(x / (scale * 0.21) + k[2]);
      };
      const density = noise(140);
      const growth = noise(190); // broad drifts, so lengths change gently rather than tuft by tuft

      // ---- The vine -------------------------------------------------------------------------
      // A limb held at irregular points along the cornice, sagging in lopsided swags between them.
      const swag = (base, sag0, sag1, span0, span1) => {
        const holds = [];
        for (let x = -40 - rand() * 160; ; x += span0 + rand() * (span1 - span0)) {
          holds.push({ x, y: base + (rand() - 0.5) * 5, sag: sag0 + rand() * (sag1 - sag0), lop: (rand() - 0.5) * 0.9 });
          if (x > W + 40) break;
        }
        const wob = noise(55);
        return (x) => {
          let k = 0;
          while (k < holds.length - 2 && holds[k + 1].x < x) k++;
          const a = holds[k];
          const b = holds[k + 1];
          const t = clamp01((x - a.x) / (b.x - a.x));
          // Level at each hold and lowest past the middle (lop), so the limb runs on without a kink.
          const u = clamp01(t + a.lop * 0.35 * Math.sin(Math.PI * t));
          return a.y + (b.y - a.y) * (3 * t * t - 2 * t * t * t) + a.sag * Math.pow(Math.sin(Math.PI * u), 2) + (wob(x) - 0.5) * 3;
        };
      };
      const swell = noise(90);
      const knots = [];
      for (let x = rand() * 120; x < W + 40; x += 110 + rand() * 200) knots.push({ x, h: 1.5 + rand() * 2.8, s: 5 + rand() * 9 });
      const yA = swag(8, 5, 17, 210, 380);
      const wA = (x) => taper(x) * S * (7.4 * (0.74 + 0.46 * swell(x)) + knots.reduce((s, k) => s + k.h * Math.exp(-(((x - k.x) / k.s) ** 2)), 0));
      // A second stem twined round the trunk: it crosses in front, then behind, every half turn.
      const turn = 38 + rand() * 16;
      const phase = rand() * 6.28;
      const wind = noise(80);
      const yB = (x) => yA(x) + (3.5 + 4.5 * wind(x)) * S * Math.sin(x / turn + phase);
      const wB = (x) => taper(x) * S * 3.1 * (0.78 + 0.34 * swell(x + 300));
      const frontB = (x) => Math.cos(x / turn + phase) > 0;
      // A thinner, older limb higher up, partly over the edge: it dips below the trunk in places.
      const yC = swag(1, 10, 30, 260, 460);
      const wC = (x) => taper(x) * S * 2.3 * (0.8 + 0.3 * swell(x + 700));
      const strands = [{ y: yA, w: wA }, { y: yB, w: wB }];
      if (!phone) strands.push({ y: yC, w: wC });

      // Bark as a filled ribbon that follows the limb's changing width, shaded underneath (light from
      // the upper left), with a broken pale ridge on top and, on the trunk, a twisting grain.
      const limb = (g, y, w, x0, x1, trunk) => {
        const top = [];
        const bot = [];
        const mid = [];
        for (let x = x0; x <= x1 + 0.01; x += 4) {
          const yy = y(x);
          const dy = (y(x + 1) - y(x - 1)) / 2;
          const n = Math.hypot(1, dy);
          const nx = -dy / n;
          const ny = 1 / n;
          const hw = w(x) / 2;
          top.push([x - nx * hw, yy - ny * hw]);
          bot.push([x + nx * hw, yy + ny * hw]);
          mid.push({ x, y: yy, nx, ny, hw });
        }
        if (mid.length < 2) return;
        const pts = (p) => p.map((q) => fx(q[0]) + " " + fx(q[1])).join("L");
        g.appendChild(el("path", { d: `M${pts(top)}L${pts(bot.reverse())}Z`, fill: trunk ? BARK : BARK_MID }));
        const along = (k, broken) => mid.map((m, i) => ((i === 0 || (broken && rand() < 0.09) ? "M" : "L") + fx(m.x + m.nx * m.hw * k) + " " + fx(m.y + m.ny * m.hw * k))).join("");
        g.appendChild(el("path", { d: along(0.55, false), fill: "none", stroke: BARK_DARK, "stroke-width": fx(trunk ? 2 * S : 0.9 * S), opacity: "0.5", "stroke-linecap": "round" }));
        g.appendChild(el("path", { d: along(-0.42, true), fill: "none", stroke: BARK_LIGHT, "stroke-width": fx(trunk ? 1.1 * S : 0.6 * S), opacity: "0.75", "stroke-linecap": "round" }));
        if (trunk) {
          let grain = "";
          for (let i = 1; i < mid.length; i += 1 + Math.floor(rand() * 2)) {
            const m = mid[i];
            const s = m.hw * 0.8;
            grain += `M${fx(m.x - s * 0.7)} ${fx(m.y - s)}q${fx(s * 0.1)} ${fx(s)} ${fx(s * 1.3)} ${fx(s * 2)}`;
          }
          g.appendChild(el("path", { d: grain, fill: "none", stroke: BARK_DARK, "stroke-width": "0.5", opacity: "0.32" }));
        }
      };
      const vines = el("g", {});
      if (strands[2]) limb(vines, yC, wC, A + (span ? 40 : 0), B, false);
      // The twining stem in runs: behind the trunk, then the trunk, then the runs in front.
      const runs = [];
      for (let x = A, start = A, front = frontB(A); x <= B + 4; x += 4) {
        if (frontB(x) !== front || x > B) {
          runs.push({ a: start, b: x, front });
          start = x - 4; // overlap a step, so the runs meet without a seam
          front = !front;
        }
      }
      runs.filter((r) => !r.front).forEach((r) => limb(vines, yB, wB, r.a, r.b, false));
      limb(vines, yA, wA, A, B, true);
      runs.filter((r) => r.front).forEach((r) => limb(vines, yB, wB, r.a, r.b, false));
      // A few young shoots curling off the trunk.
      for (let x = A + 40 + rand() * 80; x < Math.min(W, B); x += 140 + rand() * 220) {
        const y = yA(x) - wA(x) * 0.3;
        const dir = rand() < 0.5 ? -1 : 1;
        const r = (5 + rand() * 4) * S;
        vines.appendChild(el("path", {
          d: `M${fx(x)} ${fx(y)}c${fx(dir * r)} ${fx(-r * 0.4)} ${fx(dir * r * 2.2)} ${fx(r * 0.2)} ${fx(dir * r * 2)} ${fx(r * 1.3)}` +
             `c${fx(-dir * r * 0.2)} ${fx(r * 0.9)} ${fx(-dir * r * 1.1)} ${fx(r * 0.9)} ${fx(-dir * r * 1)} ${fx(r * 0.2)}c${fx(dir * 0.1 * r)} ${fx(-r * 0.4)} ${fx(dir * r * 0.5)} ${fx(-r * 0.4)} ${fx(dir * r * 0.5)} 0`,
          fill: "none", stroke: BARK_MID, "stroke-width": "0.8", opacity: "0.85", "stroke-linecap": "round"
        }));
      }
      still.push(vines);

      // How long a raceme wants to be at x: broad drifts across the whole width with only a gentle
      // lift toward the sides, and now and then a long one anywhere, the middle included.
      const lengthAt = (x) => {
        const e = Math.min(1, Math.min(Math.max(0, x), Math.max(0, W - x)) / (W / 2));
        const reach = span ? Math.min(H * 0.78, span.cap) * (0.3 + 0.7 * fromOuter(x)) : H * 0.78 * (0.74 + 0.26 * Math.pow(1 - e, 1.2));
        let len = reach * (0.3 + 0.7 * growth(x)) * (0.62 + rand() * 0.38);
        if (rand() < 0.15) len = Math.max(len, reach * (0.8 + rand() * 0.2));
        return len;
      };

      // ---- Nodes along the vine -------------------------------------------------------------
      // Each node carries a raceme, or a young branch with one or two, and the leaves that grow with
      // them. Nodes come in drifts: denser where the noise says.
      for (let x = (span ? A + 20 : -12) + rand() * 6; x < Math.min(W + 12, B); ) {
        const dens = density(x);
        const pick = rand();
        const s = pick < 0.6 || !strands[2] ? strands[0] : pick < 0.85 ? strands[1] : strands[2];
        const y0 = Math.max(4, s.y(x) + s.w(x) * 0.3);
        const back = rand() < 0.3;
        const g = el("g", { transform: `translate(${fx(x)} ${fx(y0)})` });
        let placed = false;

        // A raceme hanging from (ax, ay), with a short stalk. Over the text it is cut short to the
        // room there, each by a different amount, so the fringe has no hard lower edge.
        const hang = (ax, ay, scale) => {
          const top = y0 + ay;
          let len = lengthAt(x + ax);
          const cap = room(x + ax) - top - 6;
          if (len > cap) len = cap * (0.55 + rand() * 0.45);
          if (len < 18) return;
          const spur = 3 + rand() * 7;
          const r = el("g", { transform: `translate(${fx(ax)} ${fx(ay)})` });
          r.appendChild(el("path", { d: `M0 -1q${fx((rand() - 0.5) * 6)} ${fx(spur * 0.5)} 0 ${fx(spur)}`, fill: "none", stroke: BARK_MID, "stroke-width": "0.9" }));
          const body = el("g", { transform: `translate(0 ${fx(spur - 1)})` });
          r.appendChild(body);
          raceme(body, len - spur, scale * (back ? 0.78 : 1) * (0.8 + rand() * 0.35) * S, Math.floor(rand() * PETAL.length));
          g.appendChild(r);
          placed = true;
        };
        // A leaf from (ax, ay), shortened until it is clear of the text all along.
        const sprout = (ax, ay, th0, droop, behind) => {
          let len = (40 + rand() * 44) * S;
          const clear = (n) => rachis(n, th0, droop).every((p) => y0 + ay + p[1] + 14 < room(x + ax + p[0]));
          for (let k = 0; k < 6 && !clear(len); k++) len *= 0.8;
          if (len < 20 || !clear(len)) return;
          const lg = el("g", { transform: `translate(${fx(ax)} ${fx(ay)})` });
          leaf(lg, rachis(len, th0, droop), (0.85 + rand() * 0.28) * S * Math.min(1, 0.62 + len / 110));
          if (behind && g.firstChild) g.insertBefore(lg, g.firstChild);
          else g.appendChild(lg);
          placed = true;
        };
        const side = () => (rand() < 0.5 ? -1 : 1);

        if (rand() < 0.38) {
          // A young branch: leaves the vine sideways, then droops, thick at the base and tapering.
          const dir = side();
          const bl = (14 + rand() * 36) * S;
          const ex = dir * bl * (0.55 + rand() * 0.4);
          let ey = bl * (0.4 + rand() * 0.5);
          if (y0 + ey + 34 > room(x + ex)) ey *= 0.35;
          const cx = dir * bl * 0.8;
          const cy = ey * 0.08;
          const q = (t) => [2 * (1 - t) * t * cx + t * t * ex, 2 * (1 - t) * t * cy + t * t * ey];
          const top = [];
          const bot = [];
          for (let i = 0; i <= 8; i++) {
            const t = i / 8;
            const [px, py] = q(t);
            const [qx, qy] = q(Math.min(1, t + 0.01));
            const [rx, ry] = q(Math.max(0, t - 0.01));
            const n = Math.hypot(qx - rx, qy - ry) || 1;
            const hw = ((2.6 - 1.8 * t) * S) / 2;
            top.push([px - ((qy - ry) / n) * hw, py + ((qx - rx) / n) * hw]);
            bot.push([px + ((qy - ry) / n) * hw, py - ((qx - rx) / n) * hw]);
          }
          const pts = (p) => p.map((v) => fx(v[0]) + " " + fx(v[1])).join("L");
          g.appendChild(el("path", { d: `M${pts(top)}L${pts(bot.reverse())}Z`, fill: BARK_MID }));
          hang(ex, ey, 1);
          if (rand() < 0.35) {
            const [mx, my] = q(0.45);
            hang(mx, my, 0.8);
          }
          // Leaves at the branch tip, beside the flowers, and one near its base.
          sprout(ex, ey, -dir * (25 + rand() * 40), 0.5 + rand() * 0.35, rand() < 0.4);
          if (rand() < 0.6) sprout(ex * 0.3, ey * 0.1, dir * (70 + rand() * 30), 0.45 + rand() * 0.3, true);
        } else {
          hang((rand() - 0.5) * 4, 0, 1);
          // Leaves from the same node: most arch out sideways along the vine and fall, a few hang.
          const n = rand() < 0.34 ? 0 : rand() < 0.62 ? 1 : 2;
          for (let i = 0; i < n; i++) {
            const along = rand() < 0.6;
            const th0 = side() * (along ? 72 + rand() * 32 : 15 + rand() * 35);
            sprout(0, 0, th0, along ? 0.45 + rand() * 0.3 : 0.4 + rand() * 0.4, rand() < 0.5);
          }
        }
        if (placed) items.push({ x, back, g });
        x += (3 + 22 * Math.pow(1 - dens, 1.6)) * (0.6 + rand() * 0.8);
      }
      return { still, items };
    }

    const willows = [];

    const build = (stage) => {
      const section = stage.parentElement;
      const wrap = section && section.querySelector(":scope > .wrap");
      if (!section || !wrap) return null;

      const mode = ["left", "right", "both", "across"].includes(stage.dataset.side) ? stage.dataset.side : "left";
      const rand = rng(parseInt(stage.dataset.seed || "7", 10) * 7919);
      const sRect = section.getBoundingClientRect();
      const W = Math.round(sRect.width);
      const H = section.offsetHeight;
      const vw = window.innerWidth;
      const phone = vw < 720;

      // Everything a frond must not cover, in section coordinates, widened by a clear margin.
      // The vertical margin also absorbs the reveal's 18px rise.
      // D79: the wisteria keeps a wider margin round the Correspondence text, so it frames it.
      const framing = stage.dataset.plant === "wisteria";
      const CLEAR_X = phone ? 20 : framing ? 60 : 44;
      const CLEAR_Y = phone ? 30 : framing ? 96 : 48;
      const blocks = Array.from(wrap.querySelectorAll(OBSTACLES))
        .map((n) => ({ r: n.getBoundingClientRect(), media: n.matches("img, figure, .giftbox__lid-top") }))
        .filter(({ r }) => r.width > 0 && r.height > 0)
        .map(({ r, media }) => {
          // A one-line label (an overline) needs less room beside it than a block of text.
          const cx = r.height < 32 ? Math.min(CLEAR_X, 26) : CLEAR_X;
          // D86: a one-line label (the folio overline) needs only a little room above it, and a
          // photograph or the box a little more; a block of text keeps the full margin.
          const cy = r.height < 32 ? Math.min(CLEAR_Y, 26) : media ? Math.min(CLEAR_Y, 34) : CLEAR_Y;
          return { l: r.left - sRect.left - cx, r: r.right - sRect.left + cx, t: r.top - sRect.top - cy, cx };
        });
      const floor = H - 28;
      const room = (x) => blocks.reduce((top, b) => (x > b.l && x < b.r && b.t < top ? b.t : top), floor);

      // Skip the rebuild when nothing it depends on has moved (fonts.ready, idle resizes).
      const wisteria = stage.dataset.plant === "wisteria";
      const sig = [wisteria ? "wisteria" : "willow", mode, W, H, ...blocks.map((b) => `${b.l | 0},${b.r | 0},${b.t | 0}`)].join("|");
      if (stage.dataset.sig === sig && stage.childElementCount) return willows.find((w) => w.stage === stage) || null;
      stage.dataset.sig = sig;
      stage.textContent = "";
      stage.classList.remove("is-drawn");

      // Zones: where strands root. A side zone covers the empty margin and a little of the text
      // column (there only as a fringe above it); "across" covers the whole width.
      const textL = blocks.length ? Math.min(...blocks.map((b) => b.l + b.cx)) : W * 0.2;
      const textR = blocks.length ? Math.max(...blocks.map((b) => b.r - b.cx)) : W * 0.8;
      const reach = Math.max(70, Math.min(160, vw * 0.1));
      const zones = [];
      if (mode === "left" || mode === "both") zones.push({ a: -4, b: Math.max(textL + reach, W * 0.24), edge: "l" });
      if (mode === "right" || mode === "both") zones.push({ a: Math.min(textR - reach, W * 0.76), b: W + 4, edge: "r" });
      if (mode === "across") zones.push({ a: -4, b: W + 4, edge: "both" });

      const strands = [];
      if (!wisteria) zones.forEach((z) => {
        const span = z.edge === "both" ? W / 2 : z.b - z.a;
        for (let x = z.a + rand() * 4; x < z.b; ) {
          // Distance from the nearer page edge, 0 at the edge and 1 at the zone's inner end.
          const fromEdge = z.edge === "l" ? x : z.edge === "r" ? W - x : Math.min(x, W - x);
          const e = clamp01(fromEdge / span);
          // Longest at the page edge, shortening inward: an even curtain rather than tufts.
          const envelope = floor * 0.94 * Math.pow(1 - e, 1.15);
          const leader = rand() < 0.16; // a few sweeping fronds reach almost to the section's end
          let len = envelope * (leader ? 0.9 + rand() * 0.1 : 0.5 + rand() * 0.45);
          // Over the text an "across" canopy keeps a continuous short fringe.
          if (z.edge === "both") len = Math.max(len, 34 + rand() * 46);
          len = Math.min(len, room(x));
          if (len >= 20) strands.push({ x, len, out: x < W / 2 ? 1 : -1, back: rand() < 0.34 });
          x += (4 + rand() * 7) * (1 + e * 0.5); // even spacing, a little looser inward
        }
      });
      if (!wisteria && !strands.length) return null;

      const height = wisteria ? H : Math.ceil(Math.max(...strands.map((s) => s.len)) + 30);
      // A scratch drawing, laid out but invisible, only to measure each bundle.
      const svg = el("svg", { width: W, height, viewBox: `0 0 ${W} ${height}`, focusable: "false" });
      svg.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;overflow:visible";

      // One twig section with its narrow, drooping willow leaves (nearly parallel to the stem).
      const twig = (g, segLen, stroke, leafScale, taper, side0) => {
        const bend = (rand() - 0.5) * 3.2;
        g.appendChild(el("path", {
          d: `M0 0Q${bend.toFixed(2)} ${(segLen / 2).toFixed(2)} 0 ${segLen.toFixed(2)}`,
          fill: "none",
          stroke: INK,
          "stroke-width": stroke.toFixed(2),
          "stroke-linecap": "round",
          opacity: "0.58"
        }));
        let leafSide = side0;
        for (let y = 2 + rand() * 3; y < segLen; y += 4.2 + rand() * 3.6) {
          const l = (12 + rand() * 11) * leafScale * (0.5 + 0.5 * taper);
          const w = l * (0.15 + rand() * 0.06);
          const angle = leafSide * (7 + rand() * 15) * (0.6 + 0.4 * taper);
          leafSide = rand() < 0.82 ? -leafSide : leafSide;
          const fill = [INK, SAGE, SAGE, SOFT, SAGE][Math.floor(rand() * 5)];
          const leaf = el("g", {
            transform: `translate(${(bend * (y / segLen) * (1 - y / segLen) * 2).toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)})`
          });
          leaf.appendChild(el("path", { d: leafPath(l, w), fill, opacity: (0.6 + rand() * 0.36).toFixed(2) }));
          if (l > 13) {
            leaf.appendChild(el("path", {
              d: `M0 1.5L0 ${(l * 0.8).toFixed(2)}`,
              stroke: IVORY,
              "stroke-width": "0.4",
              opacity: "0.3"
            }));
          }
          g.appendChild(leaf);
        }
        return leafSide;
      };

      // Bundles: neighbouring strands of one plane. Back bundles first, so they sit behind.
      const bundles = new Map();
      const bundleFor = (s) => {
        const key = (s.back ? "b" : "f") + Math.floor(Math.max(0, s.x) / BIN);
        if (!bundles.has(key)) bundles.set(key, { back: s.back, x: s.x, g: el("g", {}) });
        return bundles.get(key);
      };
      strands.forEach((s) => bundleFor(s));
      if (wisteria) {
        // D85: "left" or "right" draws a corner cluster on that side instead of the full curtain.
        const corner = mode === "left" || mode === "right";
        const spanW = phone ? W * 0.5 : Math.max(260, Math.min(480, W * 0.32));
        const cap = phone ? 200 : 460;
        const span = !corner ? null : mode === "right" ? { a: W - spanW, b: W + 30, outer: "right", cap } : { a: -30, b: spanW, outer: "left", cap };
        const flora = drawWisteria({ W, H, room, rand, el, phone, span });
        flora.items.forEach((it) => bundleFor(it).g.appendChild(it.g));
        const vine = { back: false, still: true, x: 0, g: el("g", {}) };
        flora.still.forEach((g) => vine.g.appendChild(g));
        bundles.set("still", vine);
      }
      // Back plane, then the still vine, then the front plane.
      const rank = (b) => (b.back ? 0 : b.still ? 1 : 2);
      [...bundles.values()].sort((a, b) => rank(a) - rank(b)).forEach((b) => svg.appendChild(b.g));

      strands.forEach((s) => {
        const root = el("g", { transform: `translate(${s.x.toFixed(2)} ${(rand() * 3).toFixed(2)})` });
        bundleFor(s).g.appendChild(root);
        const segLen = s.len / SEGMENTS;
        const leafScale = Math.max(0.72, Math.min(1, s.len / 240 + 0.4)) * (s.back ? 0.85 : 1);
        const long = s.len > 150;
        let parent = root;
        let side = rand() < 0.5 ? 1 : -1;
        for (let i = 0; i < SEGMENTS; i++) {
          // The first section arches a little, as a frond does as it leaves the bough; then it falls.
          // Long fronds lean only toward the nearer page edge (s.out), away from the text.
          const lean = long
            ? (i === 0 ? rand() * 4 : (rand() - 0.4) * 2)
            : (i === 0 ? (rand() - 0.5) * 9 : (rand() - 0.5) * 2.4);
          const base = lean * s.out;
          const g = el("g", { transform: `translate(0 ${i === 0 ? 0 : segLen.toFixed(2)}) rotate(${base.toFixed(2)})` });
          parent.appendChild(g);
          const taper = 1 - i / (SEGMENTS + 1.2);
          side = twig(g, segLen, 1.15 - i * 0.13, leafScale, taper, side);
          // A side branchlet on longer fronds, forking outward at a shallow angle.
          if (s.len > 110 && (i === 1 || i === 2) && rand() < 0.55) {
            const fork = el("g", { transform: `translate(0 ${(segLen * (0.2 + rand() * 0.5)).toFixed(2)}) rotate(${((9 + rand() * 9) * s.out).toFixed(1)})` });
            g.appendChild(fork);
            const forkLen = segLen * (0.9 + rand() * 0.8);
            twig(fork, forkLen, 0.7, leafScale * 0.85, taper * 0.8, -side);
            const fork2 = el("g", { transform: `translate(0 ${forkLen.toFixed(2)}) rotate(${((rand() - 0.5) * 8).toFixed(1)})` });
            fork.appendChild(fork2);
            twig(fork2, forkLen * 0.8, 0.5, leafScale * 0.75, taper * 0.6, side);
          }
          parent = g;
        }
      });

      stage.style.left = "0px";
      stage.style.right = "auto";
      stage.style.width = W + "px";
      stage.style.height = height + "px"; // a real box, so the on-screen check sees the whole tree
      stage.appendChild(svg);
      const origin = svg.getBoundingClientRect();
      const shadow = !phone;
      const urls = [];
      const out = document.createDocumentFragment();
      // The breeze blows one way across the page (tips drift right) and crosses it left to right,
      // about every nine seconds.
      const period = 8.6 + rand() * 1.2;

      bundles.forEach((b) => {
        const r = b.g.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const lead = shadow ? 8 : 2; // the shadow's blur reaches a few px up and left too
        const bx = Math.floor(r.left - origin.left) - lead;
        const by = Math.floor(r.top - origin.top) - 2;
        const bw = Math.ceil(r.width) + lead + 2 + (shadow ? SHADOW.pad : 0);
        const bh = Math.ceil(r.height) + 4 + (shadow ? SHADOW.pad : 0);
        const defs = shadow
          ? `<defs><filter id="s" filterUnits="userSpaceOnUse" x="${bx}" y="${by}" width="${bw}" height="${bh}">` +
            `<feDropShadow dx="${SHADOW.dx}" dy="${SHADOW.dy}" stdDeviation="${SHADOW.blur}" flood-color="${INK}" flood-opacity="0.13"/></filter></defs>`
          : "";
        const look = b.back ? ` opacity="${wisteria ? 0.72 : 0.5}"` : shadow ? ' filter="url(#s)"' : "";
        const doc =
          `<svg xmlns="${SVG_NS}" width="${bw}" height="${bh}" viewBox="${bx} ${by} ${bw} ${bh}">${defs}` +
          `<g${look}>${serializer.serializeToString(b.g)}</g></svg>`;
        const url = URL.createObjectURL(new Blob([doc], { type: "image/svg+xml" }));
        urls.push(url);

        const lag = clamp01(b.x / W) * 2.4 + rand() * 0.5;
        const dur = period * (b.back ? 1.12 : 1) + (rand() - 0.5) * 0.8;
        const amp = (b.back ? 0.7 : 1) * (0.85 + rand() * 0.3);

        const bundle = document.createElement("div");
        bundle.className = "willow__bundle";
        bundle.style.cssText = `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px`;
        // Three nested tiers: each hangs from the one above, starts a beat later and sways a
        // little further, so a frond bends rather than swinging as a rigid stick.
        // The vine itself does not sway: one still tier.
        const tiers = b.still ? 1 : TIERS;
        let host = bundle;
        let top = 0;
        const tierH = Math.round(bh / tiers);
        for (let i = 0; i < tiers; i++) {
          const h = i === tiers - 1 ? bh - top : tierH;
          const tier = document.createElement("div");
          tier.className = b.still ? "willow__tier willow__tier--still" : "willow__tier";
          tier.style.cssText =
            `top:${i === 0 ? 0 : tierH}px;height:${h}px;width:${bw}px;` +
            `background-image:url("${url}");background-size:${bw}px ${bh}px;background-position:0 ${-top}px;` +
            `--amp:${(amp * [0.7, 1, 1.4][i]).toFixed(3)}deg;--dur:${dur.toFixed(2)}s;` +
            `--delay:${(-period * 2 + lag + i * 0.55).toFixed(2)}s`;
          host.appendChild(tier);
          host = tier;
          top += h;
        }
        out.appendChild(bundle);
      });

      svg.remove();
      stage.appendChild(out);
      stage.classList.add("is-drawn");
      return { stage, urls };
    };

    // The wisteria is drawn only when it comes within reach of the screen (it is the heavier
    // drawing and sits at the foot of the page); everything else is drawn at once.
    const armed = new Set(willowStages.filter((s) => s.dataset.plant !== "wisteria"));
    const buildAll = () => {
      willowStages.forEach((stage) => {
        if (!armed.has(stage)) return;
        const prev = willows.find((w) => w.stage === stage);
        const next = build(stage);
        if (prev && prev !== next) {
          prev.urls.forEach((u) => URL.revokeObjectURL(u));
          willows.splice(willows.indexOf(prev), 1);
        }
        if (next && next !== prev) willows.push(next);
      });
    };
    buildAll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildAll);

    if ("IntersectionObserver" in window) {
      const near = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          if (!e.isIntersecting || armed.has(e.target)) return;
          armed.add(e.target);
          near.unobserve(e.target);
          buildAll();
        }),
        { rootMargin: "900px 0px" }
      );
      willowStages.forEach((s) => { if (!armed.has(s)) near.observe(s); });
    } else {
      willowStages.forEach((s) => armed.add(s));
      buildAll();
    }

    // The breeze runs only while a willow is on screen.
    if ("IntersectionObserver" in window) {
      const vio = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.target.classList.toggle("is-resting", !e.isIntersecting)),
        { rootMargin: "120px 0px" }
      );
      willowStages.forEach((s) => vio.observe(s));
    }

    let lastW = window.innerWidth;
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth === lastW) return; // ignore mobile toolbar height changes
        lastW = window.innerWidth;
        buildAll();
      }, 180);
    });
  }

  /* ---------- 4. The cursor (D93): a sage point at the heart of a five-petal hairline blossom that turns
     as it trails the pointer, opens over links and blooms into the ivory label disc ---------- */
  if (!finePointer.matches) return;

  const dot = document.createElement("div");
  const ring = document.createElement("div");
  dot.className = "cursor-dot";
  ring.className = "cursor-ring";
  const PETAL = "M0 -3C5.5 -4.5 7.5 -11.5 3.4 -15.2C1.6 -16.6 -1.6 -16.6 -3.4 -15.2C-7.5 -11.5 -5.5 -4.5 0 -3Z";
  ring.innerHTML =
    '<span class="cursor-ring__spin"><svg class="cursor-ring__bloom" viewBox="-17 -17 34 34">' +
    [0, 72, 144, 216, 288].map((r) => `<path d="${PETAL}" transform="rotate(${r})"/>`).join("") +
    "</svg></span>" +
    '<span class="cursor-ring__inner">' +
    '<span class="cursor-ring__label"></span>' +
    "</span>";
  dot.setAttribute("aria-hidden", "true");
  ring.setAttribute("aria-hidden", "true");
  document.body.append(ring, dot);
  const label = ring.querySelector(".cursor-ring__label");
  const spin = ring.querySelector(".cursor-ring__spin");

  let mx = -100, my = -100, rx = -100, ry = -100, turn = 0;
  let running = false;
  let shown = false;

  const loop = () => {
    const ease = reduceMotion.matches ? 1 : 0.2;
    const sx = (mx - rx) * ease;
    const sy = (my - ry) * ease;
    rx += sx;
    ry += sy;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    // The blossom turns as it trails, like a petal carried on air; it rests when the pointer does.
    if (!reduceMotion.matches) {
      turn = (turn + sx * 0.4 + sy * 0.15) % 360; // D95: a slow, quiet turn
      spin.style.transform = `rotate(${turn.toFixed(2)}deg)`;
    }
    if (Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1) {
      running = false; // settle: stop the loop until the pointer moves again
      return;
    }
    requestAnimationFrame(loop);
  };

  const TEXT_FIELDS = "input, textarea, select, [contenteditable='true'], [contenteditable='']";

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (!shown) {
        shown = true;
        rx = mx;
        ry = my;
        root.classList.add("has-cursor");
      }

      const t = e.target instanceof Element ? e.target : null;
      const inField = !!(t && t.closest(TEXT_FIELDS));
      const labelled = t && t.closest("[data-cursor]");
      const interactive = t && t.closest("a, button, [role='button'], label, summary");
      const light = t && t.closest("[data-cursor-tone='light']");

      root.classList.toggle("cursor-native", inField);
      ring.classList.toggle("is-light", !!light && !labelled);
      ring.classList.toggle("is-labelled", !!labelled && !inField);
      // D99: a smaller disc where the page asks for it (the box and its card).
      ring.classList.toggle("is-small", !!labelled && labelled.hasAttribute("data-cursor-size"));
      ring.classList.toggle("is-hover", !!interactive && !labelled && !inField);
      dot.classList.toggle("is-hidden", !!labelled || inField);
      if (labelled && label) label.textContent = labelled.getAttribute("data-cursor");

      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => root.classList.remove("has-cursor"));
  document.addEventListener("pointerenter", () => { if (shown) root.classList.add("has-cursor"); });
  window.addEventListener("pointerdown", () => ring.classList.add("is-down"));
  window.addEventListener("pointerup", () => ring.classList.remove("is-down"));
})();
