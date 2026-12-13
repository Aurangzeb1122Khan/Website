"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const NAMES = ["Neon lotus", "Golden flower", "Crystal flower", "Spiral galaxy", "Particle heart"];
const TAU = Math.PI * 2;
const GOLD = Math.PI * (3 - Math.sqrt(5));

type Ctx = CanvasRenderingContext2D;

function dot(c: Ctx, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.globalAlpha = 0.2;
  c.beginPath();
  c.arc(x, y, r * 3, 0, TAU);
  c.fill();
  c.globalAlpha = 1;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

// A ring of pointed petals, each made of nested thin lines.
function petals(c: Ctx, count: number, length: number, width: number, turn: number, lines: number, color: (i: number) => string, fill = 0) {
  for (let i = 0; i < count; i++) {
    c.save();
    c.rotate(turn + (i * TAU) / count);
    c.strokeStyle = c.fillStyle = color(i);
    for (let n = lines; n >= 1; n--) {
      const w = (width * n) / lines;
      const len = length * (0.75 + (0.25 * n) / lines);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-w, -len * 0.3, -w, -len * 0.7, 0, -len);
      c.bezierCurveTo(w, -len * 0.7, w, -len * 0.3, 0, 0);
      if (fill && n === lines) {
        c.globalAlpha = fill;
        c.fill();
      }
      c.globalAlpha = n === lines ? 0.9 : 0.35;
      c.stroke();
    }
    c.restore();
  }
  c.globalAlpha = 1;
}

function glow(c: Ctx, radius: number, color: string) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, radius);
  g.addColorStop(0, "white");
  g.addColorStop(0.25, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, radius, 0, TAU);
  c.fill();
}

// Every design is drawn around (0, 0) inside a radius of 300. t is time in seconds.
const DESIGNS: ((c: Ctx, t: number) => void)[] = [
  (c, t) => {
    const colors = ["#38e8ff", "#6d6bff", "#b45cff", "#ff6ad5"];
    [[16, 280, 80], [12, 220, 70], [10, 160, 55], [8, 100, 38]].forEach(([n, len, w], k) => {
      const pulse = 1 + 0.04 * Math.sin(t * 2 + k);
      petals(c, n, len * pulse, w, t * (k % 2 ? -0.15 : 0.1), 5, () => colors[k], 0.08);
    });
    glow(c, 70, "#a86bff");
  },
  (c, t) => {
    petals(c, 16, 290, 85, t * 0.08, 8, () => "#dfe4ee");
    petals(c, 12, 200, 65, -t * 0.12, 6, () => "#ffffff");
    for (let i = 1; i < 190; i++) {
      const r = 7.5 * Math.sqrt(i);
      const a = i * GOLD + t * 0.3;
      dot(c, r * Math.cos(a), r * Math.sin(a), 2 + r / 45, r < 45 ? "#ffd166" : r < 80 ? "#f08c1c" : "#a8500c");
    }
  },
  (c, t) => {
    [[14, 285, 70], [12, 220, 60], [10, 155, 48], [8, 95, 34]].forEach(([n, len, w], k) => {
      const pulse = 1 + 0.05 * Math.sin(t * 2.4 + k * 1.3);
      petals(c, n, len * pulse, w, k * 0.22 + t * 0.1, 2, (i) => `hsl(${(i * 360) / n + k * 40 + t * 40}, 95%, 65%)`, 0.22);
    });
    glow(c, 65, "#ffd84d");
  },
  (c, t) => {
    for (let arm = 0; arm < 12; arm++) {
      for (let s = 1; s <= 34; s++) {
        const p = s / 34;
        const a = (arm * TAU) / 12 + p * 2.3 + t * 0.6;
        const r = 40 + p * 250;
        dot(c, r * Math.cos(a), r * Math.sin(a) * 0.85, s === 34 ? 5 : 2.6 - p, p < 0.5 ? "#ff5a36" : "#e0220f");
      }
    }
    for (let i = 0; i < 80; i++) {
      const r = 5 * Math.sqrt(i);
      dot(c, r * Math.cos(i * GOLD - t), r * Math.sin(i * GOLD - t), 3.5, "#ff4636");
    }
  },
  (c, t) => {
    const colors = ["#ff4bc8", "#ff85e4", "#66e8ff", "#a855f7", "#ffffff"];
    const beat = 1 + 0.05 * Math.max(0, Math.sin(t * 4)) ** 4;
    for (let i = 0; i < 700; i++) {
      const a = i * GOLD;
      const fill = (0.55 + 0.45 * ((i * 0.618) % 1) ** 0.5) * 17 * beat;
      const x = 16 * Math.sin(a) ** 3;
      const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      const size = 1.2 + 1.6 * Math.max(0, Math.sin(t * 3 + i));
      dot(c, x * fill + 4 * Math.sin(t + i), y * fill + 4 * Math.cos(t * 0.8 + i), size, colors[i % colors.length]);
    }
  },
];

export default function BloomFlower(props: { reduced?: boolean; reducedMotion?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [design, setDesign] = useState(0);
  const systemReduced = useReducedMotion();
  const still = Boolean(props.reduced || props.reducedMotion || systemReduced);

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;

    let frame = 0;
    let start = 0;

    const draw = (now: number) => {
      start ||= now;
      const t = still ? 3 : (now - start) / 1000;
      const bloom = still ? 1 : 1 - (1 - Math.min(t / 2.5, 1)) ** 3;

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = 1;
      c.fillStyle = "#04030c";
      c.fillRect(0, 0, 640, 640);

      // Twinkling stars
      for (let i = 1; i <= 80; i++) {
        c.globalAlpha = 0.3 + 0.3 * Math.sin(t * 2 + i);
        c.fillStyle = "#cfd8ff";
        c.fillRect((i * 397) % 640, (i * 233) % 640, 2, 2);
      }

      c.translate(320, 320);
      c.scale(0.2 + 0.8 * bloom, 0.2 + 0.8 * bloom);
      c.rotate((1 - bloom) * -1.5);
      c.globalCompositeOperation = "lighter"; // overlapping lines glow
      c.lineWidth = 1.4;
      DESIGNS[design](c, t);

      if (!still) frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [design, still]);

  return (
    <div className="mx-auto mt-4 w-full max-w-md">
      <canvas
        ref={ref}
        width={640}
        height={640}
        role="img"
        aria-label={`Animation: ${NAMES[design]}`}
        className="aspect-square w-full rounded-2xl"
        style={{ background: "#04030c" }}
      />
      <button
        type="button"
        onClick={() => setDesign((d) => (d + 1) % DESIGNS.length)}
        className="mt-3 w-full rounded-lg border border-blue-500/40 px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-blue-500"
      >
        {NAMES[design]} · Show next design
      </button>
    </div>
  );
}

export { BloomFlower };