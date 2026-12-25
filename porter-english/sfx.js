// Âm thanh nhẹ kiểu ASMR trong lúc học. App tự tính ra mọi tiếng, không có tệp âm thanh nào:
// đầu ngón tay gõ gỗ khi chọn, kalimba khi đúng, gõ trầm khi sai, lật giấy khi mở nghĩa, giọt nước khi qua phần mới.
// Mỗi tiếng kèm vài vọng rất gần, hơi lệch hai tai, nên đeo tai nghe sẽ thấy như ngay bên cạnh.
const SFX = (() => {
  const SR = 44100, TAU = 2 * Math.PI;
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, noise = () => rnd() * 2 - 1;
  const blank = s => new Float32Array(Math.ceil(s * SR));

  // Một tiếng ngân tắt dần: cao độ, độ lớn, thời gian tắt, lúc bắt đầu, độ mềm lúc vào. Tính dồn từ hai mẫu trước nên rất nhanh
  function ring(x, f, a, d, at = 0, up = .0015) {
    const s0 = Math.round(at * SR), n = Math.min(x.length, s0 + Math.ceil(d * 9.2 * SR)), soft = up * SR;
    const w = TAU * f / SR, q = Math.exp(-1 / (d * SR)), c = 2 * q * Math.cos(w), qq = q * q; let y2 = -Math.sin(w) / q, y1 = 0;
    for (let i = s0; i < n; i++) { const m = i - s0; x[i] += a * (m < soft ? .5 - .5 * Math.cos(Math.PI * m / soft) : 1) * y1; const y = c * y1 - qq * y2; y2 = y1; y1 = y; }
  }
  // Da tay chạm vào vật: một chớp nhiễu đã bớt âm cao. thin: bỏ cả âm trầm, còn lại tiếng nước bắn li ti
  function skin(x, a, d, cut, at = 0, up = .0006, thin = false) {
    const s0 = Math.round(at * SR), k = 1 - Math.exp(-TAU * cut / SR); let u = 0, v = 0, q = 0, was = 0;
    for (let i = s0; i < x.length; i++) {
      const t = (i - s0) / SR, e = Math.exp(-t / d); if (e < 1e-4) break;
      u += k * (noise() - u); v += k * (u - v); const y = e * Math.min(1, t / up) * v; q = .8 * (q + y - was); was = y; x[i] += a * (thin ? q : y);
    }
  }
  // Đầu ngón tay gõ lên hộp gỗ: mặt gỗ rung nhiều kiểu cùng lúc và tắt rất nhanh, nghe "cộc" chứ không ngân
  const WOOD = [[1, 1, 1], [1.52, .45, .8], [2.11, .36, .62], [2.93, .18, .5], [4.1, .1, .38]];
  function knock(x, f, a, at = 0, soft = 1, dry = 1) {
    for (const [r, g, q] of WOOD) ring(x, f * r * (1 + .015 * noise()), a * g / (r > 2 ? soft : 1), .019 * q * soft / dry, at, .0009 * soft);
    ring(x, f * .43, a * .6, .026, at, .003); skin(x, a * 2.2 * dry, .0045 * soft, 1900 / soft, at); skin(x, a * .5 * dry / soft, .0011, 7000 / soft, at);
  }
  // Thanh kalimba: ngân ấm, kèm tiếng hộp gỗ và tiếng ngón tay rời thanh kim loại
  function tine(x, f, a, at = 0, long = 1) {
    const d = .5 * long * Math.sqrt(523 / f);
    ring(x, f, a, d, at, .003); ring(x, f * 1.0028, a * .28, d * .8, at, .004); ring(x, f * 2.005, a * .1, .15, at); ring(x, f * 3.01, a * .035, .07, at); ring(x, f * 5.43, a * .055, .03, at);
    ring(x, 215, a * .2, .045, at, .002); skin(x, a * .7, .004, 2800, at);
  }
  // Mép giấy lướt qua tay: nhiễu qua bộ lọc có tâm trượt lên rồi xuống, lẫn tiếng sột soạt li ti
  function paper(x, a, len, at = 0) {
    const s0 = Math.round(at * SR), n = Math.round(len * SR); let lo = 0, bp = 0, crisp = 0;
    for (let i = 0; i < n && s0 + i < x.length; i++) {
      const t = i / n, hump = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 1.6) * (.55 + .45 * Math.sin(TAU * (t * 1.5 + .12)) ** 2);
      const f = 1500 + 3300 * Math.sin(Math.PI * t) ** 1.4, g = 2 * Math.sin(Math.PI * f / SR), hp = noise() - lo - .75 * bp; bp += g * hp; lo += g * bp;
      if (rnd() < .012) crisp = .5 + rnd(); crisp *= .86;
      x[s0 + i] += a * hump * (bp * .5 + crisp * noise() * .35);
    }
  }
  // Giọt nước rơi: bọt khí nổi lên nên cao độ vút dần, và tắt trước khi kịp ngân
  function drop(x, f, a, at = 0, d = .024, rise = .085) {
    const s0 = Math.round(at * SR), n = Math.min(x.length, s0 + Math.round(d * 8 * SR)); let p = 0;
    for (let i = s0; i < n; i++) { const t = (i - s0) / SR; p += TAU * Math.min(5000, f * Math.exp(t / rise)) / SR; x[i] += a * Math.exp(-t / d) * (t < .004 ? .5 - .5 * Math.cos(Math.PI * t / .004) : 1) * Math.sin(p); }
  }

  // Căn phòng nhỏ: vài tiếng dội gần rồi tan nhanh; hall (giây) thêm dư âm dài hơn cho kalimba và giọt nước.
  // pan từ -1 (tai trái) tới 1 (tai phải); level là độ to của khúc 60 ms to nhất
  const ECHO = [[.0067, .2, -.7], [.0109, .17, .75], [.0163, .13, -.35], [.0231, .1, .5], [.0317, .075, -.8], [.0433, .055, .65], [.0591, .04, -.2], [.0787, .028, .35]];
  function room(x, pan, wet, level, hall = 0) {
    const n = x.length + Math.round((.09 + hall) * SR), L = new Float32Array(n), R = new Float32Array(n), dark = new Float32Array(x.length), tail = Math.round(x.length * .45); let s = 0;
    for (let i = 0; i < x.length; i++) { const left = x.length - i; if (left < tail) x[i] *= .5 - .5 * Math.cos(Math.PI * left / tail); dark[i] = s += .32 * (x[i] - s); }   // đuôi tiếng tan dần, không bị cắt
    const put = (src, delay, gain, p) => {
      const gl = gain * Math.cos((p + 1) * Math.PI / 4), gr = gain * Math.sin((p + 1) * Math.PI / 4), dl = Math.round((delay + Math.max(0, p) * .00035) * SR), dr = Math.round((delay + Math.max(0, -p) * .00035) * SR);
      for (let i = 0; i < src.length; i++) { const v = src[i]; if (i + dl < n) L[i + dl] += v * gl; if (i + dr < n) R[i + dr] += v * gr; }
    };
    put(x, 0, 1.4, pan * .45); for (const [d, g, p] of ECHO) put(dark, d, g * wet * 1.4, p);
    for (let i = 0, m = Math.round(hall * 90); i < m; i++) { const t = (i + rnd()) / m; put(dark, .085 + t * hall, wet * .085 * (rnd() < .5 ? -1 : 1) * Math.exp(-4.2 * t), noise()); }
    const win = Math.round(.06 * SR); let sum = 0, top = 0;
    for (let i = 0; i < n; i++) { sum += L[i] * L[i] + R[i] * R[i]; if (i >= win) sum -= L[i - win] * L[i - win] + R[i - win] * R[i - win]; top = Math.max(top, sum); }
    const g = level / Math.sqrt(top / win / 2), tame = v => Math.tanh(v * 1.4) / 1.4;
    for (let i = 0; i < n; i++) { L[i] = tame(L[i] * g); R[i] = tame(R[i] * g); }
    return [L, R];
  }

  // Mọi tiếng có cao độ, kể cả tiếng gõ, đều nằm trong ngũ cung Sol trưởng nên vang chồng lên nhau vẫn thuận tai.
  // Đúng liên tiếp thì kalimba leo dần lên
  const G4 = 392, up = n => G4 * 2 ** (n / 12), SCALE = [0, 2, 4, 7, 9, 12];
  const MAKE = {
    tap: k => { const x = blank(.22); knock(x, [392, 330, 294][k] || 330, 1); return room(x, (k - 1) * .8, 1, .085); },   // chọn đáp án 1, 2, 3
    tick: () => { const x = blank(.14); knock(x, 494, 1, 0, .8); return room(x, 0, .8, .036); },                          // bấm tiếp tục, chạm vào câu
    page: () => { const x = blank(.4); paper(x, 1, .33); skin(x, .5, .006, 1500, .3); return room(x, .25, .7, .038); },   // lật mở nghĩa, vào bài
    right: k => { const x = blank(1.4), n = SCALE[Math.min(5, k)]; tine(x, up(n), .85); tine(x, up(n + 7), 1, .092); return room(x, .1, 1.3, .066, .3); },
    wrong: () => { const x = blank(.42); knock(x, 392, 1, 0, 1.4); knock(x, 294, 1.1, .13, 1.7); return room(x, -.1, 1.2, .088); },
    low: () => { const x = blank(.3); knock(x, 294, 1, 0, 1.6); return room(x, -.5, 1.1, .088); },                        // tự chấm: chưa nhớ
    mid: () => { const x = blank(.26); knock(x, 392, 1, 0, 1.1); return room(x, 0, 1, .08); },                            // hơi nhớ
    note: () => { const x = blank(1.2); tine(x, up(7), 1); return room(x, .5, 1.3, .062, .3); },                          // nhớ rồi
    // sang phần mới: chạm mặt nước, nước vỡ, rồi hai bọt khí nổi lên
    drop: () => { const x = blank(.36); skin(x, .29, .0011, 6500); skin(x, .9, .02, 5200, .004, .004, true); drop(x, 990, 1, .009, .021, .13); drop(x, 1900, .23, .073, .0105, .13); return room(x, .2, 3, .058, .4); },
    done: () => { const x = blank(3.2); [[0, 0], [4, .13], [7, .26], [12, .39], [16, .54]].forEach(([n, t], i) => tine(x, up(n), .8 + i * .05, t, 1.5)); tine(x, up(12), .5, .98, 1.9); tine(x, up(7), .5, .98, 1.9); return room(x, 0, 1.4, .07, .4); },
  };

  // ---- Phát tiếng ----
  const kept = {}, make = (name, k = 0) => kept[name + k] = kept[name + k] || MAKE[name](k);
  let ctx = null, idle;
  // Đóng hẳn bộ phát khi im lâu hoặc khi app bị ẩn: đỡ tốn pin, máy tính vẫn ngủ được, và iPhone không bị mất tiếng sau khi khóa màn hình
  const stop = () => { clearTimeout(idle); if (ctx) ctx.close().catch(() => {}); ctx = null; };
  // Gọi ngay lúc vừa chạm tay, để khi nhấc tay thì tiếng ra liền
  function wake() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!ctx && C) ctx = new C();
    if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});
    clearTimeout(idle); idle = setTimeout(stop, 25000);
  }
  function start(name, k, wait) {
    let s = make(name, k);
    if (Array.isArray(s)) { const b = ctx.createBuffer(2, s[0].length, SR); s.forEach((d, i) => b.getChannelData(i).set(d)); s = kept[name + k] = b; }
    const n = ctx.createBufferSource(); n.buffer = s;
    if (!/right|note|done/.test(name)) n.playbackRate.value = .97 + Math.random() * .06;   // tay người không gõ hai lần giống hệt nhau
    n.connect(ctx.destination); n.start(ctx.currentTime + wait);
  }
  // k: biến thể của tiếng (đáp án thứ mấy, đúng liên tiếp mấy câu); wait: phát sau bao nhiêu giây
  function play(name, k = 0, wait = 0) {
    try {
      wake(); if (!ctx) return;
      if (ctx.state === "running") return start(name, k, wait);
      const t = performance.now();                 // bộ phát còn đang dậy. Dậy quá muộn thì bỏ, đừng để các tiếng cũ dồn lại kêu cùng lúc
      ctx.resume().then(() => { const late = (performance.now() - t) / 1000; if (late < .6) start(name, k, Math.max(0, wait - late)); }).catch(() => {});
    } catch {}
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  // Tính sẵn lúc rảnh, mỗi lượt một tiếng, để lần đầu phát không bị trễ
  function warm() {
    const q = [["page"], ["tap", 0], ["tap", 1], ["tap", 2], ["right", 0], ["wrong"], ["tick"], ["low"], ["mid"], ["note"], ["drop"], ["right", 1], ["right", 2], ["right", 3], ["right", 4], ["right", 5], ["done"]];
    (function next() { const j = q.shift(); if (j) { make(...j); setTimeout(next, 40); } })();
  }
  return { play, stop, wake, warm, make };
})();
