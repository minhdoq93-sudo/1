// Tranh nền từng game. Nhân vật đi dọc đường mòn theo số buổi đã học.
// SCENE.svg(game, done, total) trả về cảnh rộng; SCENE.place(svg, done, bottom) đặt nhân vật và khung nhìn.
// SCENE.thumb(game, rộng) trả về ảnh nhỏ đứng yên, cắt quanh nhân vật.
const SCENE = (() => {
  const L = -400, R = 1200, f = n => n.toFixed(1);
  const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const area = p => `M${L} 1200L${p.map(([x, y]) => f(x) + " " + f(y)).join(" ")}L${R} 1200z`;
  // Núi: chia đôi đoạn thẳng, mỗi lần lệch ít dần
  const ridge = (seed, y, amp, n = 9) => { const r = rnd(seed); let p = Array.from({ length: n + 1 }, (_, i) => [L + 1600 / n * i, y + (r() - .5) * amp * 2]);
    for (let k = 0, a = amp * .7; k < 5; k++, a *= .52) p = p.flatMap((c, i) => p[i + 1] ? [c, [(c[0] + p[i + 1][0]) / 2, (c[1] + p[i + 1][1]) / 2 + (r() - .5) * a * 2]] : [c]);
    return area(p); };
  const roll = (y, a, w, ph) => area(Array.from({ length: 81 }, (_, i) => { const x = L + i * 20; return [x, y + a * Math.sin(x / w + ph) + a * .4 * Math.sin(x / w * 2.3 + ph * 2)]; }));
  // Rừng thông: mỗi cây ba tầng tán
  const wood = (seed, yAt, h, keep) => { const r = rnd(seed), p = []; for (let x = L; x < R; x += h * (.24 + r() * .2)) { const y = yAt(x), t = h * (.6 + r() * .5), w = t * .2;
    p.push([x - w, y], [x - w * .5, y - t * .36], [x - w * .72, y - t * .36], [x - w * .3, y - t * .68], [x - w * .46, y - t * .68], [x, y - t], [x + w * .46, y - t * .68], [x + w * .3, y - t * .68], [x + w * .72, y - t * .36], [x + w * .5, y - t * .36], [x + w, y]); if (keep && !keep(x)) p.length -= 11; }
    return keep ? p.reduce((d, [x, y], i) => d + (i % 11 ? "L" : (i ? "z" : "") + "M") + f(x) + " " + f(y), "") + "z" : area(p); };
  const mist = (y, h, o = .8) => `<rect x="${L}" y="${y}" width="1600" height="${h}" fill="url(#mist)" opacity="${o}"/>`;
  const TRAIL = "M40 318C120 290 160 300 230 276S350 250 420 262 560 240 620 214 720 190 760 176";
  const ROAD = "M40 292C160 286 300 276 420 278S640 268 760 262";
  const crest = "L-100 336 40 318C120 290 160 300 230 276S350 250 420 262 560 240 620 214 720 190 760 176L860 158 1200 140";
  const hill = `<path d="M${L} 1200V356${crest}V1200z" fill="url(#hill)"/><path d="M${L} 356${crest}" fill="none" stroke="var(--rim)" stroke-width="2.5"/>
<path d="M${L} 1200V410C-200 384 0 400 160 378S420 352 560 330 800 276 1200 262V1200z" fill="var(--h2)" opacity=".55"/>`;
  const tuft = (x, y, s, c = "var(--rim)") => `<path d="M${x} ${y}c${-2 * s} ${-6 * s} ${-5 * s} ${-9 * s} ${-8 * s} ${-10 * s} ${4 * s} ${2 * s} ${6 * s} ${6 * s} ${7 * s} ${10 * s}zm${s} 0c0 ${-8 * s} ${1 * s} ${-12 * s} ${4 * s} ${-15 * s} ${-1 * s} ${5 * s} ${-1 * s} ${10 * s} ${-2 * s} ${15 * s}zm${3 * s} 0c${2 * s} ${-5 * s} ${4 * s} ${-7 * s} ${8 * s} ${-8 * s} ${-3 * s} ${2 * s} ${-5 * s} ${5 * s} ${-6 * s} ${8 * s}z" fill="${c}"/>`;
  const rock = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 6l10-20 20-6 16 14 6 12z" fill="var(--rock)"/><path d="M-12-14l20-6 5 10-20 4z" fill="var(--rocklit)"/></g>`;

  const G = {
  ds: { who: "Người giao hàng", trail: TRAIL,
    sky: `<circle r="150" fill="url(#glow)"/><g fill="none" stroke-width="4" opacity=".4" mask="url(#fade)"><path d="M-128-120a130 130 0 0 0 256 0" stroke="#8a6fb0"/><path d="M-124-120a126 126 0 0 0 248 0" stroke="#5d9bc0"/><path d="M-120-120a122 122 0 0 0 240 0" stroke="#7fb37a"/><path d="M-116-120a118 118 0 0 0 232 0" stroke="#e2c45c"/><path d="M-112-120a114 114 0 0 0 224 0" stroke="#d98a55"/></g>`,
    back: `<path d="${ridge(11, 128, 58)}" fill="url(#peak)"/>${mist(130, 110)}<path d="${ridge(47, 186, 40, 11)}" fill="var(--m2)"/>${mist(180, 80, .7)}<path d="${ridge(83, 232, 20, 12)}" fill="var(--m3)"/>
<path d="M190 262c60-9 120-4 190-6s150-6 190 2c-40 12-110 10-180 14s-170 6-210-4z" fill="var(--water)"/>${hill}
<g fill="var(--suit)"><path d="M742 182v-38l10-10h46l10 10v34z"/><path d="M768 136v-40h3v40z"/></g><path d="M750 150h22v5h-22zM780 150h18v5h-18z" fill="var(--lamp)"/>
${rock(112, 356, 1)}${rock(356, 312, .8)}${rock(640, 276, 1.1)}${rock(-90, 372, 1.3)}${rock(520, 322, .6)}${[[60, 336], [196, 316], [290, 290], [455, 286], [575, 262], [700, 222], [-40, 352]].map(([x, y]) => tuft(x, y, 1)).join("")}`,
    man: `<path d="M-3-26L-13-2h7L3-20 9-2h7L7-28z" fill="var(--suit)"/><path d="M-15-3h10v4h-10zM8-3h11v4H8z" fill="var(--lamp)"/>
<path d="M-6-25C-6-38-2-49 6-51s11 6 9 13L8-24z" fill="var(--suit)"/><path d="M7-51c0-9 5-13 11-12s8 8 5 12-9 6-16 0z" fill="var(--suit)"/><path d="M18-60c4 1 5 5 3 8l-5-1z" fill="#d9a987"/>
<g transform="rotate(8 -10 -40)"><path d="M-25-42h22v17h-22zM-24-61h20v17h-20zM-26-80h22v17h-22zM-22-95h16v13h-16z" fill="#eef0ea"/><path d="M-9-42h6v17h-6zM-9-61h5v17h-5zM-9-80h5v17h-5zM-10-95h4v13h-4z" fill="#a9b2ad"/><path d="M-25-35h22v3h-22zM-24-54h20v3h-20zM-26-73h22v3h-22z" fill="var(--lamp)"/></g>
<path d="M8-44l12 12 6-3" fill="none" stroke="var(--suit)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` },
  hunter: { who: "Người thợ săn", trail: TRAIL,
    sky: `<circle r="170" fill="url(#glow)"/><circle r="34" fill="var(--sun)"/>`,
    back: `<path d="${roll(150, 24, 170, .6)}" fill="var(--m1)"/><g data-side transform="translate(330)"><path d="M0 146q7-7 13 0q6-7 13 0M34 130q5-5 10 0q5-5 10 0M-14 128q4-4 8 0q4-4 8 0" fill="none" stroke="var(--m3)" stroke-width="2" stroke-linecap="round" opacity=".75"/></g>${mist(150, 90)}<path d="${wood(5, x => 214 + 8 * Math.sin(x / 90), 34)}" fill="var(--m2)"/>${mist(196, 60, .75)}
<path d="M${L} 240h1600v700H${L}z" fill="var(--water)"/><path d="M120 252h120M180 262h170M60 270h90M420 256h110" stroke="var(--sun)" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>
<path d="${wood(19, x => 262 + (x < 300 ? Math.max(0, 60 - x) * .06 : 0), 74, x => x < 176 || x > 452)}" fill="var(--m3)"/><path d="M${L} 254L-100 254 210 258C170 264 150 263 40 268S-240 280 ${L} 282zM420 262C470 252 560 246 700 246H1200V420H600C540 300 480 274 420 262z" fill="var(--m3)"/>${hill}
${[[40, 332], [90, 320], [176, 306], [262, 284], [330, 272], [404, 276], [500, 268], [560, 254], [650, 224], [724, 202], [-60, 350], [-20, 344]].map(([x, y], i) => tuft(x, y + 4, 1.1 + i % 3 * .25)).join("")}`,
    mate: `<g fill="var(--suit)"><path d="M-22-28c10-5 26-5 34-2l6-14c2-5 8-7 13-5l7 5-2 4-9 1-6 17c-1 4-4 6-7 7l1 17h-4l-3-16-20-1-3 17h-4l1-19c-3-2-5-6-4-11z"/><path d="M22-48c-6-5-9-12-7-20m1 9c-4-1-7-4-8-8m19 18c-1-7 2-13 8-17m-6 8c4 0 7-2 9-5" fill="none" stroke="var(--suit)" stroke-width="2.4" stroke-linecap="round"/></g>`,
    man: `<path d="M-4-28L-11-2h8L2-20 7-2h8L8-28z" fill="#26382f"/><path d="M-13-4h12v5h-12zM6-4h12v5H6z" fill="var(--suit)"/><path d="M-8-26c-1-14 1-24 9-26s13 5 12 13l-3 14z" fill="var(--lamp)"/><path d="M-17-50c0-5 12-6 12-1l2 20c0 4-14 4-14 0z" fill="#26382f"/>
<path d="M2-53c-1-7 3-11 8-11s8 4 7 9-4 6-8 6z" fill="#d9a987"/><path d="M-2-60l22 1-1 3-22-2zM2-61c0-7 4-9 8-9s7 3 7 9z" fill="#26382f"/><path d="M-6-22L33-49" stroke="var(--suit)" stroke-width="3.6" stroke-linecap="round"/><path d="M-9-20l12-8" stroke="#7a4a26" stroke-width="6" stroke-linecap="round"/><path d="M4-44l5 13 10-6" fill="none" stroke="var(--lamp)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` },
  ets2: { who: "Xe tải", trail: ROAD,
    sky: `<circle r="150" fill="url(#glow)"/><g fill="var(--cloud)"><path d="M-70 6c-12 0-16-14-4-18 2-16 24-20 32-8 10-8 26 0 24 12 12 0 14 14 2 14z"/><path d="M-196 44c-9 0-12-10-3-13 1-12 18-15 24-6 7-6 19 0 18 9 9 0 10 10 2 10z" opacity=".8"/></g>`,
    back: `<path d="${ridge(29, 122, 44, 10)}" fill="url(#peak)"/>${mist(120, 110)}<path d="${roll(188, 12, 130, 1)}" fill="var(--m2)"/>
<g data-side transform="translate(520)" stroke="var(--blade)" stroke-width="3" stroke-linecap="round" fill="none"><path d="M0 202v-62m0 0l-3-24m3 24l22 10m-22-10l-19 15M56 200v-46m0 0l10-17m-10 17l10 17m-10-17h-19M118 198v-66m0 0l21-12m-21 12l1 25m-1-25l-22-11"/></g>
<path d="${roll(212, 7, 160, 2.4)}" fill="var(--m3)"/><path d="M-60 232C60 208 160 212 250 212L330 262H-120zM430 208C520 200 600 200 690 196L830 252H470zM-330 232c60-10 120-10 180-8l40 40h-260z" fill="var(--field)"/>
<path d="M-60 232C60 208 160 212 250 212M-76 240C60 216 170 220 264 220M-92 249C50 226 180 230 284 230M430 208C520 200 600 200 690 196M438 218C530 209 620 210 722 206" fill="none" stroke="var(--rim)" stroke-width="1.2" opacity=".5"/>
<g><path d="M330 218h16v16h-16zM352 214h20v20h-20zM398 216h18v18h-18z" fill="#f1efe8"/><path d="M326 218l12-11 12 11zM348 214l14-12 14 12zM394 216l13-11 13 11zM378 200l6-26 6 26z" fill="var(--roof)"/><path d="M379 200h10v34h-10z" fill="#f1efe8"/></g>
<path d="M${L} 262C-160 240 100 246 400 236S900 226 1200 226V1200H${L}z" fill="var(--h1)"/>
<path d="M${L} 302L40 292C160 286 300 276 420 278S640 268 760 262L1200 246" fill="none" stroke="var(--tar)" stroke-width="58"/><path d="M${L} 278L40 268C160 262 300 252 420 254S640 244 760 238L1200 222M${L} 327L40 317C160 311 300 301 420 303S640 293 760 287L1200 271" fill="none" stroke="#f4f5f2" stroke-width="2" opacity=".75"/>
<path d="M${L} 1200V340L40 328C160 322 300 312 420 314S640 304 760 298L1200 282V1200z" fill="url(#hill)"/>
${[232, 612, -170].map((x, i) => `<g transform="translate(${x} ${[258, 246, 270][i]})"><path d="M8 0v-44M52 0v-44" stroke="#3b4247" stroke-width="3"/><rect y="-78" width="60" height="38" rx="3" fill="#1c4f9c" stroke="#fff" stroke-width="1.5"/><path d="M12-48v-18l-5 6m5-6l5 6" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M26-66h26M26-58h18M26-50h22" stroke="#fff" stroke-width="3"/></g>`).join("")}`,
    front: `<path d="M${L} 330L40 318C160 312 300 302 420 304S640 294 760 288L1200 272" fill="none" stroke="var(--rail)" stroke-width="5"/>${Array.from({ length: 27 }, (_, i) => { const x = -380 + i * 60; return `<path d="M${x} ${f(319 - x * .034)}v13" stroke="var(--rail)" stroke-width="3"/>`; }).join("")}${[[20, 352], [130, 346], [250, 336], [390, 334], [520, 328], [690, 318]].map(([x, y]) => tuft(x, y, 1.1)).join("")}`,
    man: `<path d="M-66-14H52v6H-66z" fill="#23282c"/><rect x="-68" y="-58" width="84" height="44" rx="2" fill="#f7f8f5"/><path d="M-68-30h84v8h-84z" fill="var(--lamp)"/><path d="M-54-58v28M-40-58v28M-26-58v28M-12-58v28M2-58v28" stroke="#c4cccb" stroke-width="1"/>
<path d="M22-12v-42c0-5 3-7 7-7h13c5 0 8 3 9 8l4 22v19z" fill="var(--lamp)"/><path d="M34-50h9c3 0 4 2 5 5l3 12H34z" fill="var(--glass)"/><path d="M20-58l9-9h10l3 6H24z" fill="var(--lamp)"/><path d="M50-20h6v6h-6z" fill="#ffe9a8"/><path d="M24-14h32v6H24z" fill="#23282c"/>
${[-54, -38, -22, 28, 47].map(x => `<circle cx="${x}" cy="-6" r="7.5" fill="#15191b"/><circle cx="${x}" cy="-6" r="3" fill="#9aa3a5"/>`).join("")}` },
  };
  const stars = (() => { const r = rnd(7); return Array.from({ length: 34 }, () => `<circle cx="${f(r() * 620)}" cy="${f(r() * 230)}" r="${f(.6 + r() * .9)}"/>`).join(""); })();
  const grad = (id, stops, y1, y2) => `<linearGradient id="${id}" x1="0" x2="0" ${y1 == null ? 'y1="0" y2="1"' : `gradientUnits="userSpaceOnUse" y1="${y1}" y2="${y2}"`}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`;

  // Nhiều cảnh có thể nằm chung một trang, có cảnh đang ẩn, nên mỗi cảnh cần mã màu riêng
  let seq = 0;
  const own = s => { const uid = ++seq; return s.replace(/(url\(#|id=")([a-z]+)/g, `$1$2-${uid}`); };
  const body = () => `
<defs>${grad("sky", [[0, "var(--sky1)"], [1, "var(--sky2)"]], -420, 190)}${grad("peak", [[0, "var(--snow)"], [.42, "var(--m1)"]], 62, 250)}${grad("mist", [[0, "var(--sky2)", 0], [1, "var(--sky2)", 1]])}${grad("hill", [[0, "var(--h1)"], [1, "var(--h2)"]], 200, 420)}
<radialGradient id="glow"><stop stop-color="var(--sun)" stop-opacity=".9"/><stop offset="1" stop-color="var(--sun)" stop-opacity="0"/></radialGradient>
<mask id="fade" maskUnits="userSpaceOnUse" x="-140" y="-130" width="280" height="150"><rect x="-140" y="-130" width="280" height="150" fill="url(#ends)"/></mask>${grad("ends", [[0, "#000"], [1, "#fff"]], -118, -40)}</defs>
<rect x="${L}" y="-1600" width="1600" height="2000" fill="url(#sky)"/><g data-stars fill="var(--star)" transform="translate(230 -40)">${stars}</g>`;
  const man = g => `<ellipse cy="1" rx="${g === "ets2" ? 68 : 20}" ry="3.5" fill="#000" opacity=".28"/>${G[g].man}`;
  const svg = (g, done, total) => { const c = G[g]; return own(`<svg data-g="${g}" data-n="${total}" preserveAspectRatio="none" role="img" aria-label="${c.who} trên đường, đã đi ${done} trên ${total} chặng">${body()}<g data-far>${c.sky}</g>${c.back}
<path data-trail d="${c.trail}" fill="none"/><g data-dots></g><g data-mate>${c.mate || ""}</g><g data-man>${man(g)}</g>${c.front || ""}</svg>`); };
  const CUT = { ds: [230, 276, "163 163 132 132", "120 158 320 150"], hunter: [230, 276, "166 178 118 118", "130 150 320 150"], ets2: [420, 290, "336 176 164 164", "260 158 320 150"] };
  const thumb = (g, wide) => { const [x, y, sq, wd] = CUT[g], box = wide ? wd : sq; return own(`<svg class="sc-${g}" viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body()}${G[g].back}<g transform="translate(${x} ${y})">${man(g)}</g>${G[g].front || ""}</svg>`); };

  // bottom: chiều cao (px) phần nút ở đáy, để đường mòn luôn nằm ngay phía trên
  function place(el, done, bottom) {
    const cw = el.clientWidth, ch = el.clientHeight; if (!cw || !ch) return;
    const q = s => el.querySelector(`[data-${s}]`), tr = q("trail"), len = tr.getTotalLength(), n = +el.dataset.n, truck = el.dataset.g === "ets2";
    const pos = i => len * (.05 + .87 * Math.min(i, n) / n), at = i => tr.getPointAtLength(pos(i)), p = at(done);
    q("dots").innerHTML = Array.from({ length: n }, (_, i) => { const d = at(i + 1); return `<circle cx="${f(d.x)}" cy="${f(d.y)}" r="${i < done ? 3.6 : 2.6}" fill="#fff" opacity="${i < done ? 1 : .5}"/>`; }).join("");
    q("man").setAttribute("transform", `translate(${f(p.x)} ${f(p.y + (truck ? 12 : 0))})`);
    const m = tr.getPointAtLength(Math.min(len, pos(done) + 190)); q("mate").setAttribute("transform", `translate(${f(m.x)} ${f(m.y + 1)})`);
    const w = Math.max(390, Math.min(1080, 250 + cw * .5)), k = w / cw, h = ch * k;
    const x = Math.max(L + 10, Math.min(R - 10 - w, p.x - w * .38)), y = p.y - (ch - bottom - (truck ? 74 : 48)) * k;
    el.setAttribute("viewBox", `${f(x)} ${f(y)} ${f(w)} ${f(h)}`);
    q("stars").setAttribute("transform", `translate(${f(x + w * .55)} ${f(y)})`);   // sao chỉ ở nửa phải: nằm cạnh chữ dễ nhìn nhầm thành dấu
    q("side")?.setAttribute("transform", `translate(${f(x + w * .64)})`);
    const z = Math.max(.55, Math.min(1, h / 480));   // thẻ thấp thì thu nhỏ mặt trời, cầu vồng cho khỏi bị cắt
    q("far").setAttribute("transform", `translate(${f(x + w * (cw < 640 ? .84 : .74))} ${f(Math.min({ ds: 92, hunter: 128, ets2: 84 }[el.dataset.g], y + h * .38))}) scale(${f(z * 10) / 10})`);
  }
  return { svg, place, thumb };
})();
