// art.js — all artwork is hand-drawn inline SVG: gloam creatures, the bellkeeper,
// card motifs and UI icons. No emoji, no image files, no network.
const PALETTES = {
  hag: ['#123a3a', '#2b7a6e', '#b8f0d8'], crab: ['#4a1f1a', '#b5502f', '#ffd166'],
  wraith: ['#1c2450', '#4a5db0', '#cfe0ff'], eel: ['#0d3a4a', '#2fa8b8', '#d8fbff'],
  angler: ['#14243e', '#31517d', '#ffe27a'], golem: ['#2c2c34', '#5d5d6e', '#e8dcc0'],
  choirist: ['#241a44', '#5a439e', '#e6dcff'], sexton: ['#33241a', '#7a5636', '#ffcf8a'],
  kelp: ['#10301c', '#2e7d46', '#c8f7c0'], leech: ['#3d1630', '#94406e', '#ffd9ec'],
  admiral: ['#3a1408', '#c05a1e', '#ffe9a8'], mother: ['#08303e', '#1e8a96', '#c8fbff'],
  cantor: ['#1a1038', '#6a4fc0', '#fff3c8'], vesper: ['#141c3e', '#8a6a2a', '#ffe9a8'],
  keeper: ['#0d2f3a', '#17707e', '#ffd166'],
};
const eyes = (x, y, gap, color, r = 4) =>
  `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>`;

function creatureBody(kind, [dark, mid, glow]) {
  switch (kind) {
    case 'hag': return `
      <path d="M100 26 C64 40 54 96 44 176 L66 162 L84 180 L100 164 L118 180 L134 162 L156 176 C146 96 136 40 100 26Z" fill="${dark}"/>
      <path d="M100 34 C78 46 72 92 68 150 L100 138 L132 150 C128 92 122 46 100 34Z" fill="${mid}" opacity=".75"/>
      <ellipse cx="100" cy="66" rx="21" ry="26" fill="#cfe8d8"/>
      <path d="M78 52 C66 84 70 118 60 142 M122 52 C134 84 130 118 140 142 M88 42 C82 70 84 96 78 118 M112 42 C118 70 116 96 122 118" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${eyes(100, 64, 8, '#0a2a24', 3.4)}
      <ellipse cx="100" cy="84" rx="6" ry="9" fill="#0a2a24"/>
      <path d="M52 118 L30 140 M148 118 L170 140" stroke="${mid}" stroke-width="9" stroke-linecap="round"/>
      <path d="M30 140 l-8 14 M34 142 l-2 15 M170 140 l8 14 M166 142 l2 15" stroke="#cfe8d8" stroke-width="4" stroke-linecap="round"/>`;
    case 'crab': case 'admiral': return `
      <path d="M34 158 L14 178 M48 166 L34 188 M166 158 L186 178 M152 166 L166 188" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="100" cy="118" rx="58" ry="46" fill="${mid}"/>
      <path d="M48 104 C66 76 134 76 152 104 C128 92 72 92 48 104Z" fill="${dark}" opacity=".55"/>
      <path d="M60 128 h80 M66 146 h68" stroke="${dark}" stroke-width="5" opacity=".5" stroke-linecap="round"/>
      <circle cx="34" cy="82" r="27" fill="${mid}"/><path d="M20 66 L46 82 L18 94 C12 84 13 74 20 66Z" fill="${dark}"/>
      <circle cx="166" cy="82" r="27" fill="${mid}"/><path d="M180 66 L154 82 L182 94 C188 84 187 74 180 66Z" fill="${dark}"/>
      <path d="M86 76 L80 48 M114 76 L120 48" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="79" cy="44" r="9" fill="${glow}"/><circle cx="121" cy="44" r="9" fill="${glow}"/>
      <circle cx="79" cy="44" r="4" fill="#201008"/><circle cx="121" cy="44" r="4" fill="#201008"/>
      ${kind === 'admiral'
        ? `<path d="M64 62 L100 30 L136 62 L124 66 L100 44 L76 66Z" fill="#1c2a4a"/><circle cx="100" cy="118" r="13" fill="${glow}"/><path d="M100 108 l3 7 7 1 -5 5 1 7 -6-3 -6 3 1-7 -5-5 7-1Z" fill="${dark}"/>`
        : `<path d="M100 20 C92 38 92 52 100 66 C108 52 108 38 100 20Z" fill="#ff7a59"/><path d="M84 106 h32 v22 c0 12 -16 20 -16 20 s-16-8-16-20Z" fill="${glow}" opacity=".9"/>`}`;
    case 'wraith': case 'vesper': return `
      <path d="M100 14 L112 34 H88Z" fill="${glow}"/>
      <path d="M100 32 C72 44 62 84 58 128 L44 152 H156 L142 128 C138 84 128 44 100 32Z" fill="${mid}"/>
      <path d="M100 32 C84 42 76 84 74 128 L66 152 H92 C88 96 90 58 100 32Z" fill="#ffffff" opacity=".16"/>
      <path d="M44 152 h112 l6 14 H38Z" fill="${dark}"/>
      <circle cx="100" cy="176" r="13" fill="${glow}"/>
      <path d="M118 58 L106 82 L120 96 L108 122" stroke="${dark}" stroke-width="4" fill="none"/>
      ${eyes(100, 88, 15, glow, 5)}
      <path d="M86 116 C94 108 106 108 114 116" stroke="${glow}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${kind === 'vesper' ? `<path d="M58 108 C34 118 24 140 28 164 M142 108 C166 118 176 140 172 164" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="28" cy="168" r="8" fill="${glow}"/><circle cx="172" cy="168" r="8" fill="${glow}"/>
      <path d="M70 30 L82 12 L96 28 L108 10 L120 28 L132 14 L130 36 H72Z" fill="${glow}"/>` : ''}`;
    case 'eel': case 'mother': return `
      <path d="M34 168 C70 120 44 96 84 66 C112 45 140 52 158 30" stroke="${mid}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M34 168 C70 120 44 96 84 66 C112 45 140 52 158 30" stroke="${dark}" stroke-width="30" fill="none" stroke-linecap="round" stroke-dasharray="4 26" opacity=".45"/>
      <path d="M58 118 C40 106 34 88 40 70 C56 82 62 98 58 118Z" fill="${glow}" opacity=".8"/>
      <ellipse cx="162" cy="28" rx="20" ry="15" fill="${mid}" transform="rotate(-32 162 28)"/>
      <circle cx="168" cy="22" r="4.5" fill="${glow}"/>
      <path d="M176 36 l10 4 -11 5 M170 42 l8 7 -12 1" fill="#eaffff"/>
      ${kind === 'mother' ? `<path d="M60 176 C96 150 120 158 150 138" stroke="${dark}" stroke-width="17" fill="none" stroke-linecap="round"/>
      <circle cx="154" cy="136" r="11" fill="${mid}"/><circle cx="157" cy="132" r="3" fill="${glow}"/>
      <path d="M30 150 C18 128 26 108 44 98" stroke="${mid}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <circle cx="47" cy="95" r="9" fill="${mid}"/><circle cx="50" cy="92" r="2.6" fill="${glow}"/>` : ''}`;
    case 'angler': return `
      <path d="M100 62 C58 62 34 96 38 130 C42 162 70 180 102 180 C140 180 164 156 162 122 C160 88 136 62 100 62Z" fill="${mid}"/>
      <path d="M44 132 C76 118 128 118 158 130 C140 156 64 158 44 132Z" fill="${dark}"/>
      <path d="M58 128 l7 14 7-13 7 14 7-13 7 14 7-13 7 14 7-13 7 12" fill="#eaf6ff"/>
      <path d="M100 62 C104 38 126 26 146 30" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="150" cy="32" r="13" fill="${glow}"/><circle cx="150" cy="32" r="24" fill="${glow}" opacity=".18"/>
      ${eyes(100, 96, 24, glow, 5)}
      <path d="M40 108 C20 100 12 84 16 66 C32 76 40 90 40 108Z M162 108 C182 100 190 84 186 66 C170 76 162 90 162 108Z" fill="${dark}"/>`;
    case 'golem': return `
      <path d="M56 178 L48 96 L72 58 L128 58 L152 96 L144 178Z" fill="${mid}"/>
      <path d="M72 58 L100 40 L128 58 L118 84 H82Z" fill="${dark}"/>
      <path d="M48 100 L18 146 L34 158 L56 128 M152 100 L182 146 L166 158 L144 128" fill="${mid}"/>
      ${eyes(100, 68, 13, glow, 4.5)}
      <path d="M84 140 h32" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
      ${[[70, 110], [128, 104], [96, 128], [64, 150], [136, 148], [112, 92]].map(([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="10" fill="${glow}" opacity=".85"/><circle cx="${x}" cy="${y}" r="4.5" fill="${dark}"/>`).join('')}`;
    case 'choirist': case 'cantor': return `
      <path d="M100 40 C70 54 60 112 54 182 H146 C140 112 130 54 100 40Z" fill="${dark}"/>
      <path d="M100 52 C82 64 76 112 74 182 H126 C124 112 118 64 100 52Z" fill="${mid}" opacity=".8"/>
      <ellipse cx="100" cy="76" rx="20" ry="24" fill="#e8e2f4"/>
      ${eyes(100, 70, 8, '#1a1038', 3.2)}
      <ellipse cx="100" cy="90" rx="7" ry="11" fill="#1a1038"/>
      <path d="M62 118 L36 96 M138 118 L164 96" stroke="${mid}" stroke-width="10" stroke-linecap="round"/>
      <path d="M36 84 v22 M164 72 v22" stroke="${glow}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="30" cy="108" rx="8" ry="6" fill="${glow}"/><ellipse cx="158" cy="96" rx="8" ry="6" fill="${glow}"/>
      ${kind === 'cantor' ? `<circle cx="100" cy="30" r="19" fill="none" stroke="${glow}" stroke-width="5" stroke-dasharray="70 50"/>
      <path d="M76 146 h48 v30 h-48Z" fill="${glow}"/><path d="M100 146 v30" stroke="${dark}" stroke-width="4"/>` : ''}`;
    case 'sexton': return `
      <path d="M96 44 C66 58 56 116 52 182 H142 C138 116 126 58 96 44Z" fill="${dark}"/>
      <path d="M96 56 C80 68 74 118 72 182 H122 C120 118 112 68 96 56Z" fill="${mid}" opacity=".85"/>
      <ellipse cx="96" cy="78" rx="19" ry="23" fill="#e6cfa8"/>
      <path d="M66 58 h60 l-8-16 H74Z" fill="${dark}"/>
      ${eyes(96, 76, 8, '#241408', 3.2)}
      <path d="M84 96 C90 90 102 90 108 96" stroke="#241408" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M138 104 L168 170" stroke="#5a3d22" stroke-width="8" stroke-linecap="round"/>
      <path d="M156 168 h26 l-6 22 h-14Z" fill="#8a8f9a"/>
      <rect x="24" y="104" width="24" height="32" rx="5" fill="${dark}"/>
      <circle cx="36" cy="120" r="8" fill="${glow}"/>`;
    case 'kelp': return `
      ${[-38, -22, -7, 8, 23, 38].map((dx, i) =>
        `<path d="M${100 + dx} 182 C${86 + dx} 140 ${116 + dx} 108 ${100 + dx} ${62 + (i % 3) * 10}" stroke="${i % 2 ? mid : dark}" stroke-width="13" fill="none" stroke-linecap="round"/>`).join('')}
      <ellipse cx="100" cy="58" rx="24" ry="28" fill="#dcefd2"/>
      ${eyes(100, 54, 9, '#0c2a16', 4)}
      <path d="M88 76 C94 70 106 70 112 76" stroke="#0c2a16" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M58 116 C38 108 28 92 30 74 M142 116 C162 108 172 92 170 74" stroke="${mid}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    case 'leech': return `
      <path d="M28 168 C34 112 66 66 118 52 C152 43 176 62 174 92 C172 120 148 132 128 124" stroke="${mid}" stroke-width="42" fill="none" stroke-linecap="round"/>
      <path d="M28 168 C34 112 66 66 118 52" stroke="${dark}" stroke-width="42" fill="none" stroke-linecap="round" stroke-dasharray="3 30" opacity=".5"/>
      <circle cx="166" cy="78" r="17" fill="#fff4fa"/><circle cx="160" cy="71" r="6" fill="#ffffff"/>
      ${eyes(138, 66, 0, glow, 4.5)}
      <path d="M44 176 h120" stroke="${dark}" stroke-width="8" stroke-linecap="round" opacity=".6"/>`;
    case 'keeper': return `
      <path d="M100 34 C72 48 62 108 56 184 H144 C138 108 128 48 100 34Z" fill="${dark}"/>
      <path d="M100 46 C84 58 78 110 76 184 H124 C122 110 116 58 100 46Z" fill="${mid}"/>
      <ellipse cx="100" cy="72" rx="19" ry="23" fill="#f0d9b8"/>
      <path d="M78 62 C84 42 116 42 122 62 C112 52 88 52 78 62Z" fill="${dark}"/>
      ${eyes(100, 72, 8, '#12303a', 3.4)}
      <path d="M90 88 C96 93 104 93 110 88" stroke="#12303a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M132 96 L152 40" stroke="#8a6a2a" stroke-width="7" stroke-linecap="round"/>
      <path d="M152 16 C140 24 136 40 134 52 L130 60 H174 L170 52 C168 40 164 24 152 16Z" fill="${glow}"/>
      <circle cx="152" cy="66" r="6" fill="${glow}"/>
      <path d="M66 112 L42 138" stroke="${mid}" stroke-width="11" stroke-linecap="round"/>
      <rect x="26" y="132" width="26" height="34" rx="6" fill="${dark}"/>
      <circle cx="39" cy="149" r="9" fill="#ffe9a8"/>
      <path d="M82 118 h36" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>`;
    default: return `<circle cx="100" cy="100" r="60" fill="${mid}"/>${eyes(100, 92, 18, glow, 6)}`;
  }
}
export function creatureSvg(kind, cls = '') {
  const palette = PALETTES[kind] ?? PALETTES.wraith;
  return `<svg class="creature ${cls}" viewBox="0 0 200 200" aria-hidden="true">
    <ellipse cx="100" cy="186" rx="66" ry="10" fill="#000" opacity=".35"/>
    ${creatureBody(kind, palette)}</svg>`;
}

/** Small scenic art window for a card, keyed by its motif. */
export function motifSvg(motif, hue) {
  const gid = "mg" + hue.replace(/[^a-z0-9]/gi, "");
  const s = 'stroke="#ffe9c8" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const shapes = {
    bell: `<path d="M60 18 C42 30 36 52 34 68 L28 78 H92 L86 68 C84 52 78 30 60 18Z" fill="#e8b64c"/><circle cx="60" cy="86" r="7" fill="#ffe9a8"/><path d="M18 34 C12 50 12 66 18 80 M102 34 C108 50 108 66 102 80" ${s} opacity=".7"/>`,
    wave: `<path d="M8 62 C26 38 44 38 60 56 C76 74 94 70 112 48 M8 82 C26 62 44 62 60 78 C76 94 94 90 112 70" ${s}/><circle cx="92" cy="30" r="11" fill="#ffe9a8"/>`,
    shield: `<path d="M60 14 L92 26 V54 C92 76 78 90 60 98 C42 90 28 76 28 54 V26Z" fill="#2fa8b8"/><path d="M60 24 L82 32 V54 C82 70 72 80 60 86 C48 80 38 70 38 54 V32Z" fill="#17707e"/>`,
    lantern: `<rect x="42" y="30" width="36" height="52" rx="9" fill="#243b4a"/><circle cx="60" cy="56" r="14" fill="#ffe27a"/><path d="M48 30 C48 16 72 16 72 30 M38 88 h44" ${s}/>`,
    kelp: `<path d="M38 96 C28 70 50 52 40 24 M62 96 C52 66 76 50 64 18 M86 96 C76 70 98 54 88 28" stroke="#3fae5e" stroke-width="9" fill="none" stroke-linecap="round"/>`,
    hook: `<path d="M78 12 V58 C78 82 44 84 42 60 C41 46 54 40 62 48" ${s}/><path d="M78 12 l14 12 -18 4Z" fill="#ffe9c8"/>`,
    anchor: `<circle cx="60" cy="20" r="9" ${s}/><path d="M60 29 V88 M34 44 h52 M24 66 C28 88 44 96 60 96 C76 96 92 88 96 66 M24 66 l-4-14 M24 66 l14-4 M96 66 l4-14 M96 66 l-14-4" ${s}/>`,
    shell: `<path d="M60 88 C30 84 18 58 30 36 C42 14 74 10 90 28 C104 44 96 72 78 78 C62 83 48 70 54 54 C59 41 76 40 82 52" ${s}/>`,
    foam: `<circle cx="42" cy="66" r="17" fill="#d8fbff" opacity=".9"/><circle cx="68" cy="52" r="21" fill="#aee9f2"/><circle cx="90" cy="70" r="14" fill="#d8fbff"/><circle cx="56" cy="34" r="9" fill="#ffffff"/>`,
    splash: `<path d="M20 88 C36 72 50 88 64 74 C78 60 92 76 104 64" ${s}/><path d="M60 58 C52 40 52 28 60 12 C68 28 68 40 60 58Z" fill="#7ad4e8"/><circle cx="34" cy="44" r="5" fill="#aee9f2"/><circle cx="88" cy="38" r="6" fill="#aee9f2"/>`,
    mist: `<path d="M16 40 h62 M30 58 h74 M16 76 h56" stroke="#cfe4ea" stroke-width="9" stroke-linecap="round" opacity=".85"/>`,
    spark: `<path d="M64 8 L34 58 h24 L48 102 L88 44 H62Z" fill="#ffd166"/>`,
    rot: `<circle cx="60" cy="56" r="15" fill="#8ee06a"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="${60 + 27 * Math.cos(a * Math.PI / 180)}" cy="${56 + 27 * Math.sin(a * Math.PI / 180)}" rx="13" ry="9" fill="#5da244" transform="rotate(${a} ${60 + 27 * Math.cos(a * Math.PI / 180)} ${56 + 27 * Math.sin(a * Math.PI / 180)})"/>`).join('')}`,
    net: `<path d="M24 16 L96 88 M96 16 L24 88 M60 10 V96 M16 52 h88" stroke="#d8c9a0" stroke-width="4"/><circle cx="60" cy="52" r="34" ${s}/>`,
    barnacle: `<circle cx="60" cy="58" r="30" fill="#e8dcc0"/><circle cx="60" cy="58" r="14" fill="#5d5d6e"/><circle cx="30" cy="82" r="15" fill="#d8cbb0"/><circle cx="30" cy="82" r="6" fill="#5d5d6e"/><circle cx="92" cy="80" r="17" fill="#e8dcc0"/><circle cx="92" cy="80" r="7" fill="#5d5d6e"/>`,
    eel: `<path d="M16 84 C44 84 40 44 68 40 C90 37 96 24 104 14" stroke="#2fa8b8" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="102" cy="18" r="4" fill="#d8fbff"/>`,
    choir: `<path d="M44 84 V30 l36-8 v52" ${s}/><ellipse cx="36" cy="86" rx="11" ry="8" fill="#ffe9c8"/><ellipse cx="72" cy="76" rx="11" ry="8" fill="#ffe9c8"/>`,
    heart: `<path d="M60 92 C24 66 22 34 42 24 C54 18 60 28 60 34 C60 28 66 18 78 24 C98 34 96 66 60 92Z" fill="#ff7a59"/><path d="M60 34 v44 M42 52 h36" stroke="#ffd166" stroke-width="5"/>`,
    cathedral: `<path d="M28 96 V44 C28 26 46 16 60 8 C74 16 92 26 92 44 V96 M46 96 V58 C46 46 54 40 60 36 C66 40 74 46 74 58 V96" ${s}/>`,
    pearl: `<path d="M18 72 C30 92 90 92 102 72 C84 82 36 82 18 72Z" fill="#94406e"/><circle cx="60" cy="58" r="21" fill="#fff4fa"/><circle cx="52" cy="50" r="7" fill="#ffffff"/>`,
    harpoon: `<path d="M22 92 L88 26 M88 26 l-22 2 8 10 -14 2 12 12Z" ${s}/><path d="M22 92 C40 78 34 62 48 50" stroke="#d8c9a0" stroke-width="4" fill="none"/>`,
  };
  return `<svg class="motif" viewBox="0 0 120 110" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hue}"/><stop offset="1" stop-color="#0a2432"/></linearGradient></defs>
    <rect width="120" height="110" fill="url(#${gid})"/>
    <circle cx="22" cy="24" r="3" fill="#cfeef5" opacity=".6"/><circle cx="100" cy="88" r="4" fill="#cfeef5" opacity=".5"/>
    <circle cx="88" cy="20" r="2.4" fill="#cfeef5" opacity=".6"/>
    ${shapes[motif] ?? shapes.wave}</svg>`;
}

const ICON_PATHS = {
  sword: '<path d="M5 19 L15 9 M14 4 l6-1-1 6-7 7-5-5Z M4 15 l5 5 M3 21 l3-3"/>',
  shield: '<path d="M12 3 l7 3 v6 c0 5-3 7-7 9-4-2-7-4-7-9V6Z"/>',
  buff: '<path d="M12 20 V6 M6 11 l6-6 6 6"/>',
  debuff: '<path d="M12 4 v14 M6 13 l6 6 6-6"/>',
  drop: '<path d="M12 3 C8 9 6 12 6 15 a6 6 0 0 0 12 0 C18 12 16 9 12 3Z"/>',
  summon: '<circle cx="9" cy="8" r="3.4"/><path d="M3 20 c0-4 3-6 6-6 s6 2 6 6 M18 5 v8 M14 9 h8"/>',
  coin: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7 v10 M15 9.2 c-.8-1-5.2-1-5.2 1.1 0 2.9 5.4 1.4 5.4 3.6 0 2.1-4.6 2-5.6.8"/>',
  heart: '<path d="M12 20 C5 15 3 11 5.4 7.6 7.3 5 11 5.6 12 8c1-2.4 4.7-3 6.6-.4C21 11 19 15 12 20Z"/>',
  flask: '<path d="M10 3 h4 M11 3 v6 l-4.4 8.4 A2.6 2.6 0 0 0 9 21 h6 a2.6 2.6 0 0 0 2.4-3.6L13 9V3 M8 15 h8"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 L13.4 13.4 8.5 15.5 10.6 10.6Z"/>',
  bell: '<path d="M12 4 C8.6 6 7.6 9.4 7.4 13 L6 16 h12 l-1.4-3 C16.4 9.4 15.4 6 12 4Z M10 19 a2.2 2.2 0 0 0 4 0"/>',
  hook: '<path d="M15 3 v10 a5 5 0 0 1-10 0 a4 4 0 0 1 7-2.6 M15 3 l4 3-5 1"/>',
  anchor: '<circle cx="12" cy="5" r="2.4"/><path d="M12 7.4 V20 M5 11 h14 M4 15 c.8 4 4 6 8 6 s7.2-2 8-6 M4 15 L3 11 M4 15 l4-1 M20 15 l1-4 M20 15 l-4-1"/>',
  lantern: '<rect x="8" y="7" width="8" height="12" rx="2.4"/><path d="M10 7 C10 4 14 4 14 7 M6 21 h12"/><circle cx="12" cy="13" r="2.6"/>',
  purse: '<path d="M7 8 h11 v11 a2 2 0 0 1-2 2 H8 a3 3 0 0 1-3-3V9 a3 3 0 0 1 3-3 h8 M15 14.4 h.01"/>',
  skull: '<path d="M6 15 a6.4 6.4 0 1 1 12 0 v3 h-3 v3 h-6 v-3 H6Z"/><circle cx="9.4" cy="13" r="1.6"/><circle cx="14.6" cy="13" r="1.6"/>',
  camp: '<path d="M12 4 L21 20 H3Z M12 12 L16.4 20 H7.6Z"/>',
  question: '<path d="M9 9.4 A3.2 3.2 0 1 1 12 13 v2.4"/><circle cx="12" cy="19.4" r=".6"/>',
  chest: '<path d="M4 10 a8 5 0 0 1 16 0 Z M4 10 h16 v9 H4Z M10 10 v4 h4 v-4"/>',
  swords: '<path d="M4 4 l11 11 M20 4 L9 15 M14 15 l5 5 M10 15 l-5 5 M4 20 l2.4-2.4 M20 20 l-2.4-2.4"/>',
  deck: '<rect x="5" y="4" width="12" height="16" rx="2"/><path d="M9 4 h8 a2 2 0 0 1 2 2 v12"/>',
  rot: '<circle cx="12" cy="12" r="3.4"/><path d="M12 3 v4 M12 17 v4 M3 12 h4 M17 12 h4 M6 6 l2.6 2.6 M15.4 15.4 L18 18 M18 6 l-2.6 2.6 M8.6 15.4 L6 18"/>',
  barnacle: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
  eel: '<path d="M3 17 C8 17 8 8 13 8 c4 0 5-2 7-4"/>',
  choir: '<path d="M9 18 V6 l9-2 v11"/><ellipse cx="6.6" cy="18.4" rx="2.8" ry="2"/><ellipse cx="15.6" cy="15.4" rx="2.8" ry="2"/>',
  pearl: '<circle cx="12" cy="13" r="6.4"/><path d="M4 19 c3 2 13 2 16 0"/>',
  energy: '<path d="M13 2 L5 13.4 h5 L9.6 22 18 10.2 h-5.2Z"/>',
};
export function icon(name, cls = 'icon') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] ?? ICON_PATHS.question}</svg>`;
}
