import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "#/lib/motion";

type Node = { x: number; y: number; vx: number; vy: number; r: number; lit: number };
type Pulse = { x: number; y: number; t: number };

/** Cor dos pontos: Obsidian no tema claro, quase branco no escuro (lida a cada frame). */
let OBSIDIAN = "16, 16, 16";
const readInk = () => {
  OBSIDIAN = document.documentElement.classList.contains("dark") ? "244, 245, 245" : "16, 16, 16";
};
const TEAL = "0, 199, 183";
const LINK_DISTANCE = 120;
const CURSOR_RADIUS = 190;

/**
 * "Discovery field": uma rede viva de pontos (pessoas, informação). De tempos a tempos um ponto acende em
 * teal — uma descoberta — e as suas ligações iluminam-se. O cursor atrai e liga os pontos próximos.
 * Canvas 2D, pausa fora do ecrã, estático com prefers-reduced-motion.
 */
export function DiscoveryField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = prefersReducedMotion();
    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    const pulses: Pulse[] = [];
    const cursor = { x: -9999, y: -9999 };
    let frame = 0;
    let lastDiscovery = 0;
    let visible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(150, (width * height) / 8500));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.3 + 0.7,
        lit: 0,
      }));
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      readInk();

      if (!reduce && time - lastDiscovery > 1100 && nodes.length) {
        lastDiscovery = time;
        const node = nodes[Math.floor(Math.random() * nodes.length)];
        if (node) {
          node.lit = 1;
          pulses.push({ x: node.x, y: node.y, t: 0 });
        }
      }

      for (const n of nodes) {
        if (!reduce) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -10) n.x = width + 10;
          if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          if (n.y > height + 10) n.y = -10;
          const dx = cursor.x - n.x;
          const dy = cursor.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < CURSOR_RADIUS) {
            n.x += dx * 0.004;
            n.y += dy * 0.004;
          }
          n.lit = Math.max(0, n.lit - 0.0035);
        }
      }

      // Ligações entre pontos próximos
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i] as Node;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j] as Node;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > LINK_DISTANCE) continue;
          const base = 1 - d / LINK_DISTANCE;
          const glow = Math.max(a.lit, b.lit);
          ctx.strokeStyle =
            glow > 0.05
              ? `rgba(${TEAL}, ${base * glow * 0.9})`
              : `rgba(${OBSIDIAN}, ${base * 0.08})`;
          ctx.lineWidth = glow > 0.05 ? 1.1 : 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Ligações ao cursor: "estás a ligar a rede"
      for (const n of nodes) {
        const d = Math.hypot(cursor.x - n.x, cursor.y - n.y);
        if (d > CURSOR_RADIUS) continue;
        ctx.strokeStyle = `rgba(${TEAL}, ${(1 - d / CURSOR_RADIUS) * 0.35})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(cursor.x, cursor.y);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();
      }

      for (const n of nodes) {
        ctx.fillStyle =
          n.lit > 0.05 ? `rgba(${TEAL}, ${0.4 + n.lit * 0.6})` : `rgba(${OBSIDIAN}, 0.35)`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + n.lit * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ondas de descoberta
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i] as Pulse;
        p.t += 0.012;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${TEAL}, ${(1 - p.t) * 0.6})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4 + p.t * 46, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!reduce && visible) frame = requestAnimationFrame(draw);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      cursor.x = event.clientX - rect.left;
      cursor.y = event.clientY - rect.top;
    };
    const onLeave = () => {
      cursor.x = -9999;
      cursor.y = -9999;
    };

    resize();
    frame = requestAnimationFrame(draw);

    const observer = new IntersectionObserver(([entry]) => {
      const now = entry?.isIntersecting ?? false;
      if (now && !visible && !reduce) frame = requestAnimationFrame(draw);
      visible = now;
    });
    observer.observe(canvas);
    // Com movimento reduzido o canvas é estático: redesenha quando o tema muda.
    const themeObserver = new MutationObserver(() => {
      if (reduce) requestAnimationFrame(draw);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="absolute inset-0">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
