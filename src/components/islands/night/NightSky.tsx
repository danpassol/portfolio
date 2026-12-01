import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { buildLandscape } from './landscape';
import { FRAG, VERT } from './shader';

/** Animated painted night sky + painted skyline. Fills its positioned parent; pointer events are read from that parent.
 *  `children` sit between the sky and the skyline (behind the trees). */
export default function NightSky({ children }: { children?: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svg = useMemo(() => buildLandscape(7), []);

  useEffect(() => {
    const cv = canvasRef.current!;
    // the <section> holding the title too; not parentElement: <astro-island> is display:contents (no box)
    const hero = cv.closest('section') ?? cv.parentElement!;
    const gl = cv.getContext('webgl');
    if (!gl) { cv.style.display = 'none'; return; } // CSS sky of the section stays visible

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.style.display = 'none'; return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aL = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(aL); gl.vertexAttribPointer(aL, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(pr, n);
    const uR = u('R'), uT = u('T'), uM = u('M'), uP = u('P'), uA = u('A');

    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    let mx = 0, my = 0, tx = 0, ty = 0, px = 0, py = 0, act = 0, tact = 0;
    let target: [number, number] | null = null;
    let raf = 0, visible = true;
    const t0 = performance.now();

    const draw = (now: number) => {
      mx += (tx - mx) * .05; my += (ty - my) * .05; act += (tact - act) * .04;
      if (target) { px += (target[0] - px) * .08; py += (target[1] - py) * .08; }
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, reduce ? 0 : (now - t0) / 1000);
      gl.uniform2f(uM, mx, my); gl.uniform2f(uP, px, py); gl.uniform1f(uA, act);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => { draw(now); raf = requestAnimationFrame(loop); };
    const start = () => { if (!reduce && visible && !raf) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    const size = () => {
      cv.width = Math.max(1, cv.clientWidth * dpr); cv.height = Math.max(1, cv.clientHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      if (reduce) draw(t0);
    };
    const ro = new ResizeObserver(size); ro.observe(cv); size();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
    io.observe(hero);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return; // no cursor effect on touch
      const b = hero.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width * 2 - 1; ty = -((e.clientY - b.top) / b.height * 2 - 1); tact = 1;
      const nx = (e.clientX - b.left) / b.height, ny = 1 - (e.clientY - b.top) / b.height;
      if (!target) { px = nx; py = ny; }
      target = [nx, ny];
    };
    const onLeave = () => { tx = ty = 0; tact = 0; };
    if (!reduce) { hero.addEventListener('pointermove', onMove); hero.addEventListener('pointerleave', onLeave); }
    start();

    return () => {
      stop(); ro.disconnect(); io.disconnect();
      hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      {children}
      <svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice"
        className="night-skyline absolute bottom-0 left-0 h-[62%] w-full"
        dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}
