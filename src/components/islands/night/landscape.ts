// mulberry32: tiny seeded PRNG so the skyline is identical on every visit
const rng = (a: number) => () => {
  a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Inner markup for <svg viewBox="0 0 1000 300">: painted hills, village, cypresses. */
export function buildLandscape(seed: number): string {
  const rnd = rng(seed);
  const r = (a: number, b: number) => a + rnd() * (b - a);
  let s = `<defs>
    <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="7"/>
    </filter>
    <filter id="vstroke" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.35 0.025" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .18  0 0 0 0 .28  0 0 0 0 .14  0 0 0 2.4 -1.2" result="tint"/>
      <feComposite in="tint" in2="SourceGraphic" operator="in" result="tex"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="2" result="w"/>
      <feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="tex"/></feMerge>
      <feDisplacementMap in="m" in2="w" scale="9"/>
    </filter>
    <filter id="hstroke" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.3" numOctaves="2" seed="11" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .14  0 0 0 0 .22  0 0 0 0 .45  0 0 0 2.2 -1.15" result="tint"/>
      <feComposite in="tint" in2="SourceGraphic" operator="in" result="tex"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="w"/>
      <feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="tex"/></feMerge>
      <feDisplacementMap in="m" in2="w" scale="6"/>
    </filter>
  </defs>`;
  // blue painted hills, as in the painting
  s += `<g filter="url(#hstroke)">
    <path fill="#0f1d40" d="M0 150 C90 120 160 40 250 38 C330 36 420 120 520 150 C600 170 680 160 760 175 L1000 180 L1000 300 L0 300Z"/>
    <path fill="#0a1532" d="M0 205 C120 185 260 200 380 210 C480 218 560 205 660 212 L1000 220 L1000 300 L0 300Z"/>
  </g>`;
  let v = '', w = '';
  for (let x = 420; x < 700; x += r(14,24)) {
    const hw = r(12,20), hh = r(10,22), base = 232 + r(-4,6);
    v += `<rect x="${x}" y="${base-hh}" width="${hw}" height="${hh+10}"/><path d="M${x-2} ${base-hh} L${x+hw/2} ${base-hh-r(7,12)} L${x+hw+2} ${base-hh}Z"/>`;
    if (rnd() < .55) w += `<rect class="win" style="animation-delay:${r(0,4).toFixed(1)}s" x="${x+hw*.35}" y="${base-hh*.6}" width="4" height="5"/>`;
  }
  v += `<rect x="540" y="185" width="16" height="50"/><path d="M538 185 L548 105 L558 185Z"/>`;
  s += `<g filter="url(#rough)"><g fill="#081026" stroke="#1a2f5e" stroke-width="1.2">${v}</g><g fill="#f7d35c">${w}</g></g>`;
  s += `<path filter="url(#hstroke)" fill="#060c1e" d="M0 240 C200 232 400 246 600 244 C800 242 900 236 1000 238 L1000 300 L0 300Z"/>`;
  const cyp = (x: number, h: number, wd: number) => {
    let L = `M${x} 300`, R = '';
    for (let i = 1; i <= 9; i++) {
      const y = 300 - h*i/9, k = Math.sin(Math.PI*i/9.6) * wd * (1 - i/11);
      L += ` Q${(x - k - 10).toFixed(1)} ${(y+10).toFixed(1)} ${(x - k - r(0,5)).toFixed(1)} ${y.toFixed(1)}`;
      R = ` Q${(x + k + 10).toFixed(1)} ${(y+10).toFixed(1)} ${(x + k + r(0,5)).toFixed(1)} ${y.toFixed(1)}` + R;
    }
    return `<path d="${L} L${x+r(-6,6)} ${300-h-18}${R} L${x} 300Z"/>`;
  };
  s += `<g fill="#0b1510" filter="url(#vstroke)">${cyp(820,240,32)}${cyp(870,195,26)}${cyp(950,265,36)}${cyp(990,175,24)}${cyp(40,145,18)}${cyp(70,118,14)}</g>`;
  return s;
}

