"use client";

import { useEffect, useRef } from "react";

export default function NeuralSculpture() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const media = matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let time = 0;
    let previous = 0;

    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const TAU = Math.PI * 2;

    function resize() {
      if (!canvas || !ctx) return;

      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 2);

      width = bounds.width;
      height = bounds.height;

      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      render();
    }

    function project(u: number, v: number) {
      const twist = v + 2 * u + 0.3 * Math.sin(time);

      const radius =
        1.03 + 0.22 * Math.cos(3 * u + time * 0.4) + 0.36 * Math.cos(twist);

      let x = radius * Math.cos(u);
      let y = radius * Math.sin(u);

      let z = 0.46 * Math.sin(twist) + 0.34 * Math.sin(3 * u + time * 0.38);

      const a = time * 0.16 + mouseX * 0.65;
      const b = 0.85 + mouseY * 0.55;

      const x1 = x * Math.cos(a) - z * Math.sin(a);
      const z1 = x * Math.sin(a) + z * Math.cos(a);

      x = x1;
      z = z1;

      const y1 = y * Math.cos(b) - z * Math.sin(b);
      const z2 = y * Math.sin(b) + z * Math.cos(b);

      y = y1;
      z = z2;

      const perspective = 4.8 / (4.8 - z);
      const scale = Math.min(width, height) * 0.257;

      return {
        x: width / 2 + x * scale * perspective,
        y: height / 2 + y * scale * perspective,
        z,
      };
    }

    function render() {
      if (!ctx || width === 0) return;

      ctx.clearRect(0, 0, width, height);

      const small = width < 500;
      const strands = small ? 65 : 108;
      const segments = small ? 90 : 140;

      const glow = ctx.createRadialGradient(
        width / 2,
        height / 2,
        0,
        width / 2,
        height / 2,
        width * 0.47
      );

      glow.addColorStop(0, "rgba(207,103,55,0.075)");
      glow.addColorStop(0.6, "rgba(180,75,32,0.035)");
      glow.addColorStop(1, "rgba(180,75,32,0)");

      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < strands; i++) {
        const v = (i / strands) * TAU;
        const brightness = 0.5 + 0.5 * Math.cos(v * 3 + time * 0.5);

        ctx.beginPath();

        for (let j = 0; j <= segments; j++) {
          const p = project((j / segments) * TAU, v);
          if (j === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }

        ctx.closePath();
        ctx.strokeStyle = `rgba(234,137,83,${0.095 + brightness * 0.23})`;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }

      for (let i = 0; i < 26; i++) {
        ctx.beginPath();

        for (let j = 0; j <= 55; j++) {
          const p = project((i / 26) * TAU, (j / 55) * TAU);
          if (j === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }

        ctx.strokeStyle = "rgba(255,207,160,0.105)";
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }

      for (let i = 0; i < 38; i++) {
        const p = project(
          (i / 38) * TAU + time * 0.13,
          i * 2.399 + time * 0.28
        );

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.z > 0 ? 1.65 : 0.9, 0, TAU);
        ctx.fillStyle = `rgba(255,218,176,${p.z > 0 ? 0.85 : 0.33})`;
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    }

    function animate(timestamp: number) {
      if (!visible || document.hidden || media.matches) return;

      const delta = timestamp - previous;

      if (delta > 32) {
        previous = timestamp;
        time += Math.min(delta, 50) / 1000;

        mouseX += (targetX - mouseX) * 0.055;
        mouseY += (targetY - mouseY) * 0.055;

        render();
      }

      frame = requestAnimationFrame(animate);
    }

    function restart() {
      cancelAnimationFrame(frame);

      if (!visible || document.hidden || media.matches) {
        render();
        return;
      }

      previous = performance.now();
      frame = requestAnimationFrame(animate);
    }

    function move(event: PointerEvent) {
      if (!canvas || media.matches) return;

      const rect = canvas.getBoundingClientRect();

      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    function reset() {
      targetX = 0;
      targetY = 0;
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });

    const resizeObserver = new ResizeObserver(resize);

    observer.observe(canvas);
    resizeObserver.observe(canvas);

    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", reset);
    canvas.addEventListener("pointerup", reset);

    media.addEventListener("change", restart);
    document.addEventListener("visibilitychange", restart);

    resize();
    restart();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();

      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("pointerup", reset);

      media.removeEventListener("change", restart);
      document.removeEventListener("visibilitychange", restart);
    };
  }, []);

  return (
    <div className="sculpture" aria-hidden="true">
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />

      <span className="cross cross-one">+</span>
      <span className="cross cross-two">+</span>
      <span className="cross cross-three">+</span>
      <span className="cross cross-four">+</span>

      <canvas ref={canvasRef} />

      <div className="sculpture-label">
        <span>FIG. 01</span>
        <span>NEURAL FORM</span>
        <span>GENERATIVE / LIVE</span>
      </div>
    </div>
  );
}
