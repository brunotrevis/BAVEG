/* Ilustrações geradas em SVG — substituem fotos reais no protótipo. */
(function () {
  const C = {
    mato: '#1E2616', campanha: '#3E4C24', musgo: '#6E7B3B', latao: '#C29A3A',
    neblina: '#EEF0E8', creme: '#E9E1C8'
  };

  function rng(seed) {
    let s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  // Catmull-Rom fechado -> path SVG suave
  function smoothClosed(pts) {
    const n = pts.length; let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }

  function contours(cx, cy, levels, r0, step, seed, stretch) {
    const r = rng(seed), p1 = r() * 6, p2 = r() * 6, p3 = r() * 6;
    let out = '';
    for (let k = 0; k < levels; k++) {
      const pts = [];
      for (let i = 0; i < 64; i++) {
        const t = (i / 64) * Math.PI * 2;
        const rad = (r0 + k * step) * (1 + 0.13 * Math.sin(3 * t + p1 + k * 0.05) + 0.07 * Math.sin(5 * t + p2 + k * 0.12) + 0.035 * Math.sin(8 * t + p3));
        pts.push([cx + Math.cos(t) * rad * stretch, cy + Math.sin(t) * rad]);
      }
      const index = k % 5 === 4; // curva mestra, como nas cartas topográficas
      out += `<path d="${smoothClosed(pts)}" class="${index ? 'ct ct-i' : 'ct'}"/>`;
    }
    return out;
  }

  function hero() {
    const arc = 'M90,660 Q560,-140 1010,262';
    return `<svg class="hero-art" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <mask id="arcMask" maskUnits="userSpaceOnUse"><path d="${arc}" class="arc-draw" pathLength="1"/></mask>
      </defs>
      <g class="contours">
        ${contours(1010, 262, 22, 18, 26, 7, 1.35)}
        ${contours(150, 760, 16, 60, 30, 19, 1.6)}
        ${contours(620, 900, 10, 120, 34, 3, 1.9)}
      </g>
      <path d="${arc}" class="arc" mask="url(#arcMask)"/>
      <g class="target" transform="translate(1010 262)">
        <circle r="30" class="t-ring t-ring-2"/>
        <circle r="16" class="t-ring"/>
        <circle r="4.5" class="t-dot"/>
        <path d="M-44 0H-22M22 0H44M0 -44V-22M0 22V44" class="t-cross"/>
      </g>
    </svg>`;
  }

  /* ---------- cenas ilustrativas ---------- */
  function person(x, y, h, fill, cap = true) {
    const hw = h * 0.16, head = h * 0.1;
    return `<g fill="${fill}">
      <circle cx="${x}" cy="${y - h + head}" r="${head}"/>
      ${cap ? `<rect x="${x - head * 1.1}" y="${y - h - head * 0.1}" width="${head * 2.2}" height="${head * 0.75}" rx="${head * 0.3}"/>` : ''}
      <rect x="${x - hw}" y="${y - h + head * 2.1}" width="${hw * 2}" height="${h * 0.42}" rx="${hw * 0.6}"/>
      <rect x="${x - hw * 0.9}" y="${y - h * 0.42}" width="${hw * 0.8}" height="${h * 0.42}" rx="${hw * 0.3}"/>
      <rect x="${x + hw * 0.1}" y="${y - h * 0.42}" width="${hw * 0.8}" height="${h * 0.42}" rx="${hw * 0.3}"/>
    </g>`;
  }

  function araucaria(x, base, h, fill) {
    // tronco nu e copa em candelabro: galhos sobem até um topo quase plano
    const top = base - h, sw = Math.max(1.2, h * 0.02);
    let g = `<g fill="${fill}" stroke="${fill}" stroke-linecap="round"><path d="M${x},${base} L${x},${top + h * 0.08}" stroke-width="${sw * 1.8}" fill="none"/>`;
    const tiers = [[0.6, 0.46], [0.7, 0.36], [0.8, 0.25], [0.88, 0.13]];
    tiers.forEach(([ty, w], i) => {
      const y = base - h * ty, tipY = top + h * (0.05 + i * 0.012);
      [-1, 1].forEach((sgn) => {
        const tx = x + sgn * h * w;
        g += `<path d="M${x},${y} Q${x + sgn * h * w * 0.92},${y + h * 0.015} ${tx},${tipY}" stroke-width="${sw}" fill="none"/>`;
        g += `<ellipse cx="${tx}" cy="${tipY - h * 0.012}" rx="${h * (0.075 - i * 0.008)}" ry="${h * 0.028}" stroke="none"/>`;
      });
    });
    g += `<ellipse cx="${x}" cy="${top + h * 0.045}" rx="${h * 0.06}" ry="${h * 0.03}" stroke="none"/>`;
    return g + '</g>';
  }

  function hills(y, amp, fill, seed) {
    const r = rng(seed); let d = `M0,${y}`;
    for (let x = 0; x <= 400; x += 80) d += ` Q${x + 40},${y - amp * (0.4 + r())} ${x + 80},${y - amp * 0.2 * r()}`;
    return `<path d="${d} L400,300 L0,300 Z" fill="${fill}"/>`;
  }

  function sky(id, a, b) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="300" fill="url(#${id})"/>`;
  }

  function building(x, y, w, h, fill, win) {
    let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/><path d="M${x - 6},${y} L${x + w / 2},${y - 18} L${x + w + 6},${y} Z" fill="${fill}"/>`;
    for (let i = 0; i < Math.floor(w / 26); i++) g += `<rect x="${x + 10 + i * 26}" y="${y + 14}" width="12" height="16" fill="${win}"/>`;
    return g;
  }

  let uid = 0;
  const scenes = {
    entardecer() {
      const id = 's' + (++uid);
      return sky(id, '#E3B96A', '#6F6A3A') + `<circle cx="290" cy="150" r="46" fill="#F3D99A" opacity=".9"/>` +
        hills(210, 50, '#4E5A2C', 3) + hills(240, 40, '#2F3A1C', 8) +
        araucaria(70, 262, 150, '#1E2616') + araucaria(130, 270, 110, '#1E2616') + araucaria(352, 268, 130, '#1E2616') +
        person(214, 268, 46, '#1E2616') + person(240, 270, 44, '#1E2616', false);
    },
    araucarias() {
      const id = 's' + (++uid);
      return sky(id, '#D7DCC6', '#9AA477') + hills(190, 30, '#A7AE85', 4) +
        araucaria(60, 220, 120, '#7C8659') + araucaria(330, 214, 110, '#7C8659') + hills(232, 26, '#5F6B36', 9) +
        `<path d="M150,262 L190,214 L230,262 Z M240,264 L272,226 L304,264 Z" fill="#3E4C24"/><path d="M190,214 L190,262 M272,226 L272,264" stroke="#C9C9A8" stroke-width="2"/>` +
        araucaria(110, 285, 170, '#24301A') + araucaria(375, 290, 150, '#24301A');
    },
    formatura() {
      const id = 's' + (++uid);
      let g = sky(id, '#CFD6BE', '#AEB794') + building(30, 96, 340, 92, '#6E7B3B', '#3E4C24') + `<rect y="188" width="400" height="112" fill="#8D8F70"/>`;
      for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) g += person(60 + i * 36 + row * 6, 232 + row * 26, 34 + row * 4, row === 2 ? '#1E2616' : '#2F3A1C');
      return g;
    },
    bandeira() {
      const id = 's' + (++uid);
      return sky(id, '#A9C0D2', '#E6E6D6') + hills(250, 30, '#5F6B36', 2) +
        `<rect x="128" y="40" width="5" height="230" fill="#3B3B33"/>` +
        `<path d="M133,48 C175,36 205,64 250,50 L250,128 C205,142 175,114 133,126 Z" fill="#2E8B4A"/>` +
        `<path d="M146,87 L191,62 L236,87 L191,112 Z" fill="#E8C43A"/>` +
        `<circle cx="191" cy="87" r="15" fill="#2B4C8C"/>` +
        person(112, 286, 54, '#1E2616') + person(160, 288, 54, '#1E2616');
    },
    desfile() {
      const id = 's' + (++uid);
      let g = sky(id, '#E7DDBF', '#C7BB92') + building(0, 70, 120, 120, '#7A6E52', '#5A503A') + building(280, 84, 120, 106, '#7A6E52', '#5A503A') +
        `<path d="M0,190 L400,190 L400,300 L0,300 Z" fill="#8C8A79"/><path d="M0,250 L400,226" stroke="#E9E1C8" stroke-width="3" stroke-dasharray="18 14"/>`;
      for (let i = 0; i < 8; i++) g += person(40 + i * 44, 272 - i * 4, 62 - i * 2.5, '#2F3A1C');
      return g + `<rect x="34" y="176" width="3" height="54" fill="#1E2616"/><path d="M37,178 L70,186 L37,196 Z" fill="${C.latao}"/>`;
    },
    turma() {
      const id = 's' + (++uid);
      let g = sky(id, '#C8D3B4', '#8E9A68') + araucaria(40, 210, 130, '#4E5A2C') + araucaria(368, 214, 120, '#4E5A2C') + `<rect y="210" width="400" height="90" fill="#5F6B36"/>`;
      for (let i = 0; i < 7; i++) g += person(92 + i * 36, 236, 72, '#1E2616', i % 2 === 0);
      for (let i = 0; i < 6; i++) g += person(110 + i * 36, 276, 66, '#2B3520', i % 3 === 1);
      return g;
    },
    quartel1998() {
      const id = 's' + (++uid);
      let g = sky(id, '#D9C9A2', '#B59F72') + building(40, 92, 320, 100, '#8A7550', '#5E4E33') + `<rect y="192" width="400" height="108" fill="#9C8761"/>`;
      for (let i = 0; i < 6; i++) g += person(90 + i * 44, 270, 70, '#4A3B26', true);
      return g + `<rect x="8" y="8" width="384" height="284" fill="none" stroke="#F2E8D0" stroke-width="10" opacity=".55"/>`;
    },
    obuseiro() {
      const id = 's' + (++uid);
      return sky(id, '#D6C9A6', '#A99A70') + hills(220, 36, '#8E8159', 6) + `<rect y="232" width="400" height="68" fill="#7E7150"/>` +
        `<g fill="#3A3122"><rect x="150" y="186" width="130" height="16" rx="4" transform="rotate(-24 215 194)"/>` +
        `<rect x="130" y="206" width="70" height="26" rx="5"/><path d="M130,232 L70,262 L78,268 L140,238 Z M190,232 L250,264 L242,270 L184,238 Z"/>` +
        `<circle cx="150" cy="240" r="20"/><circle cx="182" cy="240" r="20"/></g><circle cx="150" cy="240" r="7" fill="#7E7150"/><circle cx="182" cy="240" r="7" fill="#7E7150"/>` +
        person(290, 268, 58, '#3A3122') + person(326, 270, 56, '#3A3122') + person(92, 272, 54, '#3A3122');
    },
    noite() {
      const id = 's' + (++uid), r = rng(41);
      let g = sky(id, '#141B10', '#33402A');
      for (let i = 0; i < 40; i++) g += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 150).toFixed(0)}" r="${(r() * 1.4 + 0.3).toFixed(1)}" fill="#E9E1C8" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
      return g + `<circle cx="320" cy="62" r="18" fill="#E9E1C8" opacity=".85"/>` + hills(236, 26, '#1E2616', 5) +
        `<g fill="#0F150B"><rect x="214" y="110" width="58" height="150"/><path d="M204,110 L243,82 L282,110 Z"/><rect x="200" y="140" width="86" height="8"/></g>` +
        `<rect x="232" y="122" width="22" height="14" fill="${C.latao}" opacity=".8"/>` + person(150, 272, 60, '#0F150B') + araucaria(60, 270, 120, '#0F150B');
    }
  };

  function scene(name, label) {
    const fn = scenes[name] || scenes.entardecer;
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label || 'Imagem ilustrativa'}">${fn()}</svg>`;
  }

  // QR ilustrativo (padrão aleatório, não lê nada)
  function fakeQR() {
    const r = rng(2026), n = 25, s = 8; let g = '';
    const finder = (x, y) => `<rect x="${x * s}" y="${y * s}" width="${7 * s}" height="${7 * s}" fill="#1E2616"/><rect x="${(x + 1) * s}" y="${(y + 1) * s}" width="${5 * s}" height="${5 * s}" fill="#fff"/><rect x="${(x + 2) * s}" y="${(y + 2) * s}" width="${3 * s}" height="${3 * s}" fill="#1E2616"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
      if (!inF && r() > 0.52) g += `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="#1E2616"/>`;
    }
    return `<svg viewBox="0 0 ${n * s} ${n * s}" role="img" aria-label="QR Code ilustrativo"><rect width="100%" height="100%" fill="#fff"/>${g}${finder(0, 0)}${finder(18, 0)}${finder(0, 18)}</svg>`;
  }

  window.ART = { hero, scene, fakeQR, contours };
})();
