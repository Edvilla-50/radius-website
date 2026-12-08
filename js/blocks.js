



/* Radius block builder.
   Drop-in: add <script src="js/blocks.js"></script> after <script src="js/editor.js"></script>.
   Blocks are the source of truth; the HTML is generated into the CodeMirror editor,
   so preview and Save keep working unchanged. */
(function () {
  'use strict';

  // ---------- allowlists & sanitizers ----------
  const FONTS = {
    sans: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",
    serif: "Georgia,'Times New Roman',serif",
    mono: "ui-monospace,Menlo,Consolas,monospace",
    display: "Impact,Haettenschweiler,'Arial Narrow Bold',sans-serif",
    hand: "'Comic Sans MS','Chalkboard SE',cursive",
    rounded: "ui-rounded,'Hiragino Maru Gothic ProN',Quicksand,Nunito,'Segoe UI',sans-serif",
    elegant: "'Palatino Linotype',Palatino,'Book Antiqua',serif",
    typewriter: "'Courier New',Courier,monospace"
  };
    const ALIGN = ['left', 'center', 'right'];
  const FLEX = { left: 'flex-start', center: 'center', right: 'flex-end' };
  const RE = /<!--radius-blocks:([A-Za-z0-9+\/=]+)-->/;

  const C = v => (/^#[0-9a-f]{3,8}$/i.test(v || '') ? v : '');
  const N = (v, a, b) => Math.min(b, Math.max(a, Number(v) || 0));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const multi = s => esc(s).replace(/\n/g, '<br>');
  const url = v => { v = String(v || '').trim(); return /^(https?:\/\/|\/|mailto:)/i.test(v) ? v : ''; };
  const imgUrl = v => { v = String(v || '').trim(); return (/^(https?:\/\/|\/)/i.test(v) || /^[\w\-.\/%]+$/.test(v)) ? v : ''; };
  const cssUrl = v => { const u = imgUrl(v); return u ? u.replace(/["'()\\\s]/g, c => '%' + c.charCodeAt(0).toString(16)) : ''; };
  const LH = { tight: 1.2, normal: 1.5, relaxed: 1.8 };
  const SHADOWS = { soft: '0 4px 14px rgba(0,0,0,.25)', strong: '0 10px 30px rgba(0,0,0,.45)' };
  const OPT_LABELS = {
    bgSize: { cover: 'Fill page', contain: 'Fit whole image', auto: 'Original size' },
    bgRepeat: { 'no-repeat': 'Do not repeat', repeat: 'Tile', 'repeat-x': 'Repeat horizontally', 'repeat-y': 'Repeat vertically' },
    font: { sans: 'Clean (system)', rounded: 'Rounded', serif: 'Serif (Georgia)', elegant: 'Elegant serif', mono: 'Monospace', typewriter: 'Typewriter', display: 'Bold display', hand: 'Handwritten' },
    fontWeight: { 400: 'Regular', 600: 'Semi-bold', 700: 'Bold', 800: 'Extra bold' },
    align: { left: 'Left', center: 'Center', right: 'Right' },
    direction: { column: 'Stacked (top to bottom)', row: 'Side by side (columns)' },
    textStyle: { normal: 'Normal', italic: 'Italic', underline: 'Underlined' },
    lineHeight: { tight: 'Tight', normal: 'Normal', relaxed: 'Roomy' },
    shadow: { none: 'None', soft: 'Soft', strong: 'Strong' },
    shape: { square: 'Square', rounded: 'Rounded', circle: 'Circle' },
    level: { 1: 'Biggest (H1)', 2: 'Large (H2)', 3: 'Medium (H3)' },
    aspect: { original: 'Original', '1:1': 'Square (1:1)', '4:3': 'Landscape (4:3)', '16:9': 'Wide (16:9)', '3:4': 'Portrait (3:4)' },
    fit: { cover: 'Fill (crop to fit)', contain: 'Show the whole picture' },
    position: { center: 'Center', top: 'Top', bottom: 'Bottom', left: 'Left', right: 'Right' },
    filter: { none: 'None', grayscale: 'Black & white', sepia: 'Sepia', vivid: 'Vivid', faded: 'Faded', blur: 'Soft blur' },
    showHours: { yes: 'Show', no: 'Hide' }, showCover: { yes: 'Show', no: 'Hide' },
    showArt: { yes: 'Show', no: 'Hide' }, showPlay: { yes: 'Show', no: 'Hide' },
    artShape: { rounded: 'Rounded', square: 'Square', circle: 'Circle' }
  };
  const lum = h => {
    h = hex6(h);
    const [r, g, b] = [1, 3, 5].map(i => { const c = parseInt(h.substr(i, 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  const dec = s => JSON.parse(decodeURIComponent(escape(atob(s))));
  const nid = () => 'b' + Math.random().toString(36).slice(2, 9);

  function tcss(s) {
    let o = '';
    if (C(s.color)) o += 'color:' + s.color + ';';
    if (FONTS[s.font]) o += 'font-family:' + FONTS[s.font] + ';';
    if (s.fontSize) o += 'font-size:' + N(s.fontSize, 8, 96) + 'px;';
    if ([400, 600, 700, 800].includes(+s.fontWeight)) o += 'font-weight:' + (+s.fontWeight) + ';';
    if (ALIGN.includes(s.align)) o += 'text-align:' + s.align + ';';
    if (s.textStyle === 'italic') o += 'font-style:italic;';
    if (s.textStyle === 'underline') o += 'text-decoration:underline;';
    if (LH[s.lineHeight]) o += 'line-height:' + LH[s.lineHeight] + ';';
    return o;
  }
  function bgcss(s) {
    const c1 = C(s.bg), c2 = C(s.bg2), img = cssUrl(s.bgImage);
    if (img) {
      const size = ['cover', 'contain', 'auto'].includes(s.bgSize) ? s.bgSize : 'cover';
      const pos = ['center', 'top', 'bottom', 'left', 'right'].includes(s.bgPosition) ? s.bgPosition : 'center';
      const repeat = ['no-repeat', 'repeat', 'repeat-x', 'repeat-y'].includes(s.bgRepeat) ? s.bgRepeat : 'no-repeat';
      return "background-image:url('" + img + "');background-size:" + size + ';background-position:' + pos + ';background-repeat:' + repeat + ';' + (c1 ? 'background-color:' + c1 + ';' : '');
    }
    if (c1 && c2) return 'background:linear-gradient(135deg,' + c1 + ',' + c2 + ');';
    return c1 ? 'background:' + c1 + ';' : '';
  }
  const shcss = s => (SHADOWS[s.shadow] ? 'box-shadow:' + SHADOWS[s.shadow] + ';' : '');
  function bcss(s) {
    let o = bgcss(s);
    if (s.padding) o += 'padding:' + N(s.padding, 0, 80) + 'px;';
    if (s.radius) o += 'border-radius:' + N(s.radius, 0, 60) + 'px;';
    if (s.border) o += 'border:' + N(s.border, 0, 12) + 'px solid ' + (C(s.borderColor) || '#374151') + ';';
    o += shcss(s);
    o += 'margin:' + N(s.margin == null || s.margin === '' ? 8 : s.margin, 0, 80) + 'px 0;';
    return o;
  }
  const mar = s => N(s.margin == null || s.margin === '' ? 8 : s.margin, 0, 80);

  // ---------- widgets (same output as the existing insert buttons) ----------
  function wopts(s, p, accent, label) {
    const num = (v, d, a, b) => N(v == null || v === '' ? d : v, a, b);
    const yes = v => (v === 'no' ? 0 : 1);
    const shape = p.artShape || 'rounded';
    return {
      background: bgcss({...s, bg: C(s.bg) || '#1a1a2e'}), opacity: num(s.cardOpacity,100,10,100)/100, gap: num(s.gap,10,0,40), direction: s.layout === 'column' ? 'column' : 'row', titleSize: num(s.titleSize,13,8,36), subSize: num(s.subSize,12,8,30), coverWidth: num(p.coverWidth,72,30,180), coverHeight: num(p.coverHeight,34,20,120), showLink: yes(p.showLink), linkText: esc(p.linkText || 'Open in Spotify'), bg: C(s.bg) || '#1a1a2e', fg: C(s.color) || '#e2e8f0', sub: C(s.subColor) || '#94a3b8', accent: C(s.accent) || accent,
      border: C(s.borderColor) || '#2d2d4e', bw: num(s.border, 1, 0, 8), radius: num(s.radius, 12, 0, 40),
      width: num(s.width, 320, 200, 600), pad: num(s.padding, 12, 0, 40),
      font: FONTS[s.font] || 'sans-serif', shadow: shcss(s),
      label: esc(p.label == null ? label : p.label),
      art: yes(p.showArt), play: yes(p.showPlay), artSize: num(p.artSize, 44, 28, 96),
      artRadius: shape === 'circle' ? '50%' : shape === 'square' ? '0' : '8px',
      count: num(p.count, 3, 1, 5), hours: yes(p.showHours), cover: yes(p.showCover)
    };
  }
  const labelDiv = o => (o.label ? `<div style="color:${o.sub};font-size:11px;letter-spacing:.05em;text-transform:uppercase;">${o.label}</div>` : '');
  const cardCss = o => `${esc(o.background)}opacity:${o.opacity};border:${o.bw}px solid ${o.border};border-radius:${o.radius}px;padding:${o.pad}px;max-width:${o.width}px;width:100%;box-sizing:border-box;font-family:${o.font};${o.shadow}`;

  const W_STEAM = (u, o, account = u) => `<!-- Radius: Recent Steam Games (auto-updates) -->
<div id="radius-steam-${u}" style="${cardCss(o)}">
  ${labelDiv(o)}
  <div id="rs-list-${u}"></div>
</div>
<script>
(function() {
  var box = document.getElementById("radius-steam-${u}");
  var list = document.getElementById("rs-list-${u}");
  fetch("https://www.radius-create.com/steam-proxy.php?id=${account}", { cache: "no-store" })
    .then(function(r) { if (!r.ok) { throw new Error("HTTP " + r.status); } return r.json(); })
    .then(function(games) {
      if (!games || !games.length) { box.style.display = "none"; return; }
      games.slice(0, ${o.count}).forEach(function(g) {
        var row = document.createElement("div");
        row.style.cssText = "display:flex;align-items:center;gap:${o.gap}px;margin-top:${o.gap}px;";
        if (${o.cover}) {
          var img = document.createElement("img");
          img.src = "https://cdn.cloudflare.steamstatic.com/steam/apps/" + g.appid + "/header.jpg";
          img.style.cssText = "width:${o.coverWidth}px;height:${o.coverHeight}px;border-radius:4px;object-fit:cover;background:#2d2d4e;flex:none;";
          img.onerror = function() { img.style.visibility = "hidden"; };
          row.appendChild(img);
        }
        var info = document.createElement("div");
        info.style.cssText = "overflow:hidden;flex:1;";
        var name = document.createElement("div");
        name.textContent = g.name;
        name.style.cssText = "color:${o.fg};font-size:${o.titleSize}px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
        info.appendChild(name);
        if (${o.hours}) {
          var time = document.createElement("div");
          time.textContent = (Math.round(g.playtime_2weeks / 6) / 10) + " hrs past 2 weeks";
          time.style.cssText = "color:${o.sub};font-size:${o.subSize}px;";
          info.appendChild(time);
        }
        row.appendChild(info);
        list.appendChild(row);
      });
    })
    .catch(function(e) { console.error("Steam widget failed:", e); box.style.display = "none"; });
})();
<\/script>`;

  const artImg = (id, o) => `<img id="${id}" src="" alt="" style="width:${o.artSize}px;height:${o.artSize}px;border-radius:${o.artRadius};object-fit:cover;background:#2d2d4e;flex:none;${o.art ? '' : 'display:none;'}">`;

  const W_SPOTIFY = (u, o, account = u) => `<!-- Radius: Spotify Recently Played (auto-updates) -->
<div id="radius-spotify-${u}" style="display:none;align-items:center;flex-direction:${o.direction};gap:${o.gap}px;${cardCss(o)}">
  ${artImg('sp-art-' + u, o)}
  <div style="overflow:hidden;flex:1;">
    ${labelDiv(o)}
    <div id="sp-track-${u}" style="color:${o.fg};font-size:${o.titleSize}px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
    <div id="sp-artist-${u}" style="color:${o.sub};font-size:${o.subSize}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
    <a id="sp-link-${u}" href="#" target="_blank" rel="noopener" style="color:${o.accent};font-size:11px;text-decoration:none;${o.showLink ? "" : "display:none;"}">${o.linkText}</a>
  </div>
</div>
<script>
(function() {
  var box = document.getElementById("radius-spotify-${u}");
  function load() {
    fetch("https://www.radius-create.com/spotify-proxy.php?id=${account}&t=" + Date.now(), { cache: "no-store" })
    .then(function(r) {
      if (r.status === 204) { box.style.display = "none"; return null; }
      if (!r.ok) { return null; }
      return r.json();
    })
    .then(function(d) {
      if (!d || !d.trackName) { return; }
      document.getElementById("sp-art-${u}").src = d.albumArtUrl || "";
      document.getElementById("sp-track-${u}").textContent = d.trackName;
      document.getElementById("sp-artist-${u}").textContent = d.artist || "";
      var link = document.getElementById("sp-link-${u}");
      if (d.trackUrl && d.trackUrl.indexOf("https://open.spotify.com/") === 0) { link.href = d.trackUrl; }
      box.style.display = "flex";
    })
    .catch(function(error) { console.error("Spotify widget refresh failed:", error); });
  }
  load();
  setInterval(load, 60000);
})();
<\/script>`;

  const W_MUSIC = (u, o, account = u) => `<!-- Radius: Recently Played (auto-updates) -->
<div id="radius-recently-played-${u}" data-user-id="${account}" style="display:flex;align-items:center;flex-direction:${o.direction};gap:${o.gap}px;${cardCss(o)}">
  ${artImg('rp-art-' + u, o)}
  <div style="overflow:hidden;flex:1;">
    ${labelDiv(o)}
    <div id="rp-track-${u}" style="color:${o.fg};font-size:${o.titleSize}px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Loading...</div>
    <div id="rp-artist-${u}" style="color:${o.sub};font-size:${o.subSize}px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
  </div>
  <button id="rp-play-${u}" style="background:${o.accent};color:#0f172a;border:none;border-radius:50%;width:32px;height:32px;cursor:pointer;display:none;" aria-label="Play preview">▶</button>
</div>
<audio id="rp-audio-${u}"></audio>
<script>
(function() {
  var btn = document.getElementById("rp-play-${u}");
  var audio = document.getElementById("rp-audio-${u}");
  var playing = false;
  var currentPreviewUrl = "";
  var PLAY = ${o.play};
  function loadRecentlyPlayed() {
    fetch("https://www.radius-create.com/music-proxy.php?id=${account}&t=" + Date.now(), { cache: "no-store" })
    .then(function(r) { if (!r.ok) { throw new Error("HTTP " + r.status); } return r.json(); })
    .then(function(data) {
      if (!data || !data.trackName) { return; }
      document.getElementById("rp-art-${u}").src = data.albumArtUrl || "";
      document.getElementById("rp-track-${u}").textContent = data.trackName;
      document.getElementById("rp-artist-${u}").textContent = data.artistName || "";
      var newPreviewUrl = data.previewUrl || "";
      if (newPreviewUrl && PLAY) {
        btn.style.display = "block";
        if (playing && currentPreviewUrl !== newPreviewUrl) {
          audio.pause();
          audio.src = newPreviewUrl;
          audio.play().catch(function() {});
        }
        currentPreviewUrl = newPreviewUrl;
      } else {
        btn.style.display = "none";
        currentPreviewUrl = "";
        if (playing) { audio.pause(); playing = false; btn.textContent = "▶"; }
      }
    })
    .catch(function(error) { console.error("Recently Played refresh failed:", error); });
  }
  btn.onclick = function() {
    if (!currentPreviewUrl) { return; }
    if (playing) { audio.pause(); btn.textContent = "▶"; playing = false; return; }
    audio.src = currentPreviewUrl;
    audio.play()
      .then(function() { btn.textContent = "❚❚"; playing = true; })
      .catch(function(error) { console.error("Recently Played preview failed:", error); btn.textContent = "▶"; playing = false; });
  };
  audio.onended = function() { btn.textContent = "▶"; playing = false; };
  loadRecentlyPlayed();
  setInterval(loadRecentlyPlayed, 30000);
})();
<\/script>`;

  // ---------- block definitions ----------
  const LABEL = { heading: 'Heading', text: 'Text', image: 'Image', button: 'Button', box: 'Box', divider: 'Divider', spacer: 'Spacer', steam: 'Steam games', spotify: 'Spotify', music: 'Apple Music' };

  const MAKERS = {
    heading: () => ({ type: 'heading', props: { text: 'My heading', level: 2 }, style: { fontSize: 32, fontWeight: 700, align: 'left' } }),
    text: () => ({ type: 'text', props: { text: 'Write something about yourself.' }, style: { fontSize: 16, align: 'left' } }),
    image: () => ({ type: 'image', props: { src: '', alt: '', width: 100 }, style: { align: 'center', shape: 'square', aspect: 'original', fit: 'cover', filter: 'none', shadow: 'none' } }),
    button: () => ({ type: 'button', props: { text: 'Visit my site', href: 'https://' }, style: { bg: '#22c55e', color: '#0f172a', fontSize: 15, fontWeight: 600, padding: 10, radius: 8, align: 'left' } }),
    row: () => ({ type: 'box', props: { direction: 'row', gap: 12 }, style: { padding: 0 }, children: [] }),
    box: () => ({ type: 'box', props: { direction: 'column', gap: 8 }, style: { bg: '#1f2937', padding: 16, radius: 12 }, children: [] }),
    divider: () => ({ type: 'divider', props: { thickness: 1 }, style: { color: '#374151' } }),
    spacer: () => ({ type: 'spacer', props: { height: 24 }, style: {} }),
    steam: () => ({ type: 'steam', props: { label: 'Recently played on Steam', count: 3, showCover: 'yes', showHours: 'yes' }, style: { align: 'left', radius: 12 } }),
    spotify: () => ({ type: 'spotify', props: { label: '', showArt: 'yes', artShape: 'rounded', artSize: 44 }, style: { align: 'left', radius: 12 } }),
    music: () => ({ type: 'music', props: { label: '', showArt: 'yes', artShape: 'rounded', artSize: 44, showPlay: 'yes' }, style: { align: 'left', radius: 12 } })
  };
  const PALETTE = [['heading', 'Heading'], ['text', 'Text'], ['image', 'Image'], ['button', 'Button'], ['row', 'Row'], ['box', 'Box'], ['divider', 'Divider'], ['spacer', 'Spacer'], ['steam', 'Steam'], ['spotify', 'Spotify'], ['music', 'Apple Music']];

  const fText = [
    { s: 'style', k: 'font', l: 'Font', t: 'select', o: Object.keys(FONTS) },
    { s: 'style', k: 'fontSize', l: 'Size', t: 'num', min: 8, max: 96 },
    { s: 'style', k: 'fontWeight', l: 'Weight', t: 'select', o: ['400', '600', '700', '800'] },
    { s: 'style', k: 'align', l: 'Align', t: 'select', o: ALIGN },
    { s: 'style', k: 'color', l: 'Text color', t: 'color' },
    { s: 'style', k: 'textStyle', l: 'Text style', t: 'select', o: ['normal', 'italic', 'underline'] },
    { s: 'style', k: 'lineHeight', l: 'Line spacing', t: 'select', o: ['normal', 'tight', 'relaxed'] }
  ];
  const fBox = [
    { s: 'style', k: 'bg', l: 'Background color', t: 'color' },
    { s: 'style', k: 'bg2', l: 'Fade to (gradient)', t: 'color' },
    { s: 'style', k: 'bgImage', l: 'Background image', t: 'image' },
    { s: 'style', k: 'padding', l: 'Padding', t: 'num', min: 0, max: 80 },
    { s: 'style', k: 'radius', l: 'Rounded corners', t: 'num', min: 0, max: 60 },
    { s: 'style', k: 'border', l: 'Border width', t: 'num', min: 0, max: 12 },
    { s: 'style', k: 'borderColor', l: 'Border color', t: 'color' },
    { s: 'style', k: 'shadow', l: 'Shadow', t: 'select', o: ['none', 'soft', 'strong'] },
    { s: 'style', k: 'margin', l: 'Space above/below', t: 'num', min: 0, max: 80 }
  ];
  const fSurface = [
    { s: 'style', k: 'bg2', l: 'Gradient ending color', t: 'color' },
    { s: 'style', k: 'bgImage', l: 'Background image', t: 'image' },
    { s: 'style', k: 'cardOpacity', l: 'Block opacity (%)', t: 'num', min: 10, max: 100 }
  ];
  const fCard = [
    ...fSurface,
    { s: 'style', k: 'gap', l: 'Item spacing', t: 'num', min: 0, max: 40 },
    { s: 'style', k: 'titleSize', l: 'Title size', t: 'num', min: 8, max: 36 },
    { s: 'style', k: 'subSize', l: 'Subtitle size', t: 'num', min: 8, max: 30 },
    { s: 'style', k: 'bg', l: 'Card color', t: 'color' },
    { s: 'style', k: 'color', l: 'Title text color', t: 'color' },
    { s: 'style', k: 'subColor', l: 'Smaller text color', t: 'color' },
    { s: 'style', k: 'borderColor', l: 'Border color', t: 'color' },
    { s: 'style', k: 'border', l: 'Border width', t: 'num', min: 0, max: 8 },
    { s: 'style', k: 'radius', l: 'Rounded corners', t: 'num', min: 0, max: 40 },
    { s: 'style', k: 'width', l: 'Card width (px)', t: 'num', min: 200, max: 600 },
    { s: 'style', k: 'padding', l: 'Inner spacing', t: 'num', min: 0, max: 40 },
    { s: 'style', k: 'shadow', l: 'Shadow', t: 'select', o: ['none', 'soft', 'strong'] },
    { s: 'style', k: 'font', l: 'Font', t: 'select', o: Object.keys(FONTS) },
    { s: 'style', k: 'align', l: 'Align', t: 'select', o: ALIGN },
    { s: 'style', k: 'margin', l: 'Space above/below', t: 'num', min: 0, max: 80 }
  ];
  const fAccent = { s: 'style', k: 'accent', l: 'Accent color (button / link)', t: 'color' };
  const fArt = [
    { s: 'style', k: 'layout', l: 'Widget layout', t: 'select', o: ['row', 'column'] },
    { s: 'props', k: 'label', l: 'Heading above the track (optional)', t: 'text' },
    { s: 'props', k: 'showArt', l: 'Album art', t: 'select', o: ['yes', 'no'] },
    { s: 'props', k: 'artShape', l: 'Album art shape', t: 'select', o: ['rounded', 'square', 'circle'] },
    { s: 'props', k: 'artSize', l: 'Album art size (px)', t: 'num', min: 28, max: 96 }
  ];
  const FIELDS = {
    heading: [{ s: 'props', k: 'text', l: 'Text', t: 'area' }, { s: 'props', k: 'level', l: 'Level', t: 'select', o: ['1', '2', '3'] }, ...fText, ...fBox],
    text: [{ s: 'props', k: 'text', l: 'Text', t: 'area' }, ...fText, ...fBox],
    image: [
      { s: 'style', k: 'bg', l: 'Block background', t: 'color' },
      ...fSurface,
      { s: 'style', k: 'padding', l: 'Inner spacing', t: 'num', min: 0, max: 80 },
      { s: 'style', k: 'radius', l: 'Custom corner radius', t: 'num', min: 0, max: 60 },
      { s: 'style', k: 'font', l: 'Caption font', t: 'select', o: Object.keys(FONTS) },
      { s: 'style', k: 'captionSize', l: 'Caption size', t: 'num', min: 8, max: 36 },
      { s: 'props', k: 'src', l: 'Picture', t: 'image' },
      { s: 'props', k: 'alt', l: 'Description (for screen readers)', t: 'text' },
      { s: 'props', k: 'caption', l: 'Caption (optional)', t: 'text' },
      { s: 'props', k: 'link', l: 'Link when clicked (optional)', t: 'text' },
      { s: 'props', k: 'width', l: 'Width (%)', t: 'num', min: 5, max: 100 },
      { s: 'style', k: 'shape', l: 'Shape', t: 'select', o: ['square', 'rounded', 'circle'] },
      { s: 'style', k: 'aspect', l: 'Crop to ratio', t: 'select', o: ['original', '1:1', '4:3', '16:9', '3:4'] },
      { s: 'style', k: 'fit', l: 'When cropped', t: 'select', o: ['cover', 'contain'] },
      { s: 'style', k: 'position', l: 'Keep this part in view', t: 'select', o: ['center', 'top', 'bottom', 'left', 'right'] },
      { s: 'style', k: 'filter', l: 'Filter', t: 'select', o: ['none', 'grayscale', 'sepia', 'vivid', 'faded', 'blur'] },
      { s: 'style', k: 'opacity', l: 'Opacity (%)', t: 'num', min: 10, max: 100 },
      { s: 'style', k: 'rotate', l: 'Tilt (degrees)', t: 'num', min: -15, max: 15 },
      { s: 'style', k: 'border', l: 'Border width', t: 'num', min: 0, max: 12 },
      { s: 'style', k: 'borderColor', l: 'Border color', t: 'color' },
      { s: 'style', k: 'shadow', l: 'Shadow', t: 'select', o: ['none', 'soft', 'strong'] },
      { s: 'style', k: 'captionColor', l: 'Caption color', t: 'color' },
      { s: 'style', k: 'align', l: 'Align', t: 'select', o: ALIGN },
      { s: 'style', k: 'margin', l: 'Space above/below', t: 'num', min: 0, max: 80 }
    ],
    button: [{ s: 'props', k: 'text', l: 'Label', t: 'text' }, { s: 'props', k: 'href', l: 'Link', t: 'text' }, { s: 'style', k: 'bg', l: 'Button color', t: 'color' }, { s: 'style', k: 'color', l: 'Text color', t: 'color' }, { s: 'style', k: 'font', l: 'Font', t: 'select', o: Object.keys(FONTS) }, { s: 'style', k: 'fontSize', l: 'Size', t: 'num', min: 8, max: 96 }, { s: 'style', k: 'fontWeight', l: 'Weight', t: 'select', o: ['400', '600', '700', '800'] }, { s: 'style', k: 'padding', l: 'Padding', t: 'num', min: 0, max: 80 }, { s: 'style', k: 'radius', l: 'Rounded corners', t: 'num', min: 0, max: 60 }, { s: 'style', k: 'align', l: 'Align', t: 'select', o: ALIGN }, { s: 'style', k: 'margin', l: 'Space above/below', t: 'num', min: 0, max: 80 }],
    box: [{ s: 'props', k: 'direction', l: 'Layout', t: 'select', o: ['column', 'row'] }, { s: 'props', k: 'gap', l: 'Gap between items', t: 'num', min: 0, max: 80 }, { s: 'style', k: 'font', l: 'Font', t: 'select', o: Object.keys(FONTS) }, { s: 'style', k: 'color', l: 'Text color', t: 'color' }, ...fBox],
    divider: [{ s: 'props', k: 'thickness', l: 'Thickness', t: 'num', min: 1, max: 12 }, { s: 'style', k: 'color', l: 'Color', t: 'color' }, { s: 'style', k: 'margin', l: 'Space above/below', t: 'num', min: 0, max: 80 }],
    spacer: [{ s: 'props', k: 'height', l: 'Height', t: 'num', min: 4, max: 200 }],
    steam: [
      { s: 'props', k: 'label', l: 'Heading', t: 'text' },
      { s: 'props', k: 'count', l: 'Number of games', t: 'num', min: 1, max: 5 },
      { s: 'props', k: 'showCover', l: 'Game cover images', t: 'select', o: ['yes', 'no'] },
      { s: 'props', k: 'showHours', l: 'Hours played', t: 'select', o: ['yes', 'no'] },
      { s: 'props', k: 'coverWidth', l: 'Cover width', t: 'num', min: 30, max: 180 },
      { s: 'props', k: 'coverHeight', l: 'Cover height', t: 'num', min: 20, max: 120 },
      ...fCard
    ],
    spotify: [...fArt, { s: 'props', k: 'showLink', l: 'Spotify link', t: 'select', o: ['yes','no'] }, { s: 'props', k: 'linkText', l: 'Link text', t: 'text' }, fAccent, ...fCard],
    music: [...fArt, { s: 'props', k: 'showPlay', l: 'Preview play button', t: 'select', o: ['yes', 'no'] }, fAccent, ...fCard]
  };
  const PAGE_FIELDS = [
    { k: 'bg', l: 'Background color', t: 'color' }, { k: 'bg2', l: 'Fade to (gradient)', t: 'color' }, { k: 'bgImage', l: 'Background image', t: 'image' }, { k: 'color', l: 'Text color', t: 'color' },
    { k: 'bgSize', l: 'Image size', t: 'select', o: ['cover', 'contain', 'auto'] },
    { k: 'bgPosition', l: 'Image position', t: 'select', o: ['center', 'top', 'bottom', 'left', 'right'] },
    { k: 'bgRepeat', l: 'Image repetition', t: 'select', o: ['no-repeat', 'repeat', 'repeat-x', 'repeat-y'] },
    { k: 'font', l: 'Font', t: 'select', o: Object.keys(FONTS) }, { k: 'fontSize', l: 'Base size', t: 'num', min: 10, max: 28 },
    { k: 'maxWidth', l: 'Content width', t: 'num', min: 320, max: 1400 }, { k: 'padding', l: 'Page padding', t: 'num', min: 0, max: 80 }
  ];

  const THEMES = [
    { name: 'Midnight', bg: '#0f172a', color: '#e2e8f0' },
    { name: 'Paper', bg: '#ffffff', color: '#111827' },
    { name: 'Sunset', bg: '#c2410c', bg2: '#be185d', color: '#ffffff' },
    { name: 'Ocean', bg: '#0369a1', bg2: '#1e3a8a', color: '#ffffff' },
    { name: 'Forest', bg: '#14532d', bg2: '#052e16', color: '#ecfccb' },
    { name: 'Terminal', bg: '#0d0d0d', color: '#00ff66', font: 'mono' }
  ];

  // ---------- state ----------
  let root = { children: [] };
  let page = defaultPage();
  let sel = null, drag = null, drop = null, lastHtml = '', timer = null, active = false;
  let warns = [], hist = [], hi = -1;

  function defaultPage() { return { bg: '#0f172a', color: '#e2e8f0', font: 'sans', fontSize: 16, maxWidth: 720, padding: 24 }; }
  const make = key => { const b = MAKERS[key](); b.id = nid(); if (b.children) b.children = []; return b; };
  function reid(b) { b.id = nid(); (b.children || []).forEach(reid); return b; }
  function byId(id, arr) {
    for (const b of (arr || root.children)) {
      if (b.id === id) return b;
      const f = b.children && byId(id, b.children);
      if (f) return f;
    }
    return null;
  }
  function locate(id, arr) {
    arr = arr || root.children;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].id === id) return { arr, idx: i };
      const f = arr[i].children && locate(id, arr[i].children);
      if (f) return f;
    }
    return null;
  }
  const contains = (b, id) => (b.children || []).some(c => c.id === id || contains(c, id));
  function remove(id) { const f = locate(id); if (f) f.arr.splice(f.idx, 1); }

  // ---------- HTML generation ----------
  function renderBlock(b) {
    const s = b.style || {}, p = b.props || {};
    switch (b.type) {
      case 'heading': {
        const l = N(p.level || 2, 1, 3);
        return `<h${l} style="${tcss(s)}${bcss(s)}">${multi(p.text)}</h${l}>`;
      }
      case 'text':
        return `<p style="line-height:1.5;${tcss(s)}${bcss(s)}">${multi(p.text)}</p>`;
      case 'image': {
        const src = imgUrl(p.src);
        if (!src) return '';
        const al = ALIGN.includes(s.align) ? s.align : 'center';
        const shape = s.shape || '';
        const br = shape === 'circle' ? '50%' : shape === 'rounded' ? N(s.radius == null || s.radius === '' ? 16 : s.radius,0,60) + 'px' : N(s.radius, 0, 60) + 'px';
        const AR = { '1:1': '1/1', '4:3': '4/3', '16:9': '16/9', '3:4': '3/4' };
        const FILT = { grayscale: 'grayscale(1)', sepia: 'sepia(.8)', vivid: 'saturate(1.5) contrast(1.1)', faded: 'contrast(.85) brightness(1.1) saturate(.8)', blur: 'blur(2px)' };
        const ar = shape === 'circle' ? '1/1' : AR[s.aspect];
        let st = 'display:block;width:100%;height:auto;max-width:100%;border-radius:' + br + ';';
        if (ar) st += 'aspect-ratio:' + ar + ';object-fit:' + (s.fit === 'contain' ? 'contain' : 'cover') + ';';
        if (ar && ['top', 'bottom', 'left', 'right'].includes(s.position)) st += 'object-position:' + s.position + ';';
        if (FILT[s.filter]) st += 'filter:' + FILT[s.filter] + ';';
        if (s.opacity != null && s.opacity !== '' && N(s.opacity, 10, 100) < 100) st += 'opacity:' + (N(s.opacity, 10, 100) / 100) + ';';
        if (s.rotate) st += 'transform:rotate(' + N(s.rotate, -15, 15) + 'deg);';
        if (s.border) st += 'border:' + N(s.border, 0, 12) + 'px solid ' + (C(s.borderColor) || '#ffffff') + ';box-sizing:border-box;';
        st += shcss(s);
        let img = `<img src="${esc(src)}" alt="${esc(p.alt)}" style="${st}">`;
        const href = url(p.link);
        if (href) img = `<a href="${esc(href)}" target="_blank" rel="noopener" style="display:block;">${img}</a>`;
        const cap = String(p.caption || '').trim()
          ? `<div style="margin-top:6px;font-size:${N(s.captionSize || 13,8,36)}px;font-family:${FONTS[s.font] || FONTS.sans};text-align:${al};${C(s.captionColor) ? 'color:' + s.captionColor + ';' : 'opacity:.75;'}">${multi(p.caption)}</div>` : '';
        return `<div style="text-align:${al};margin:${mar(s)}px 0;"><div style="display:inline-block;width:${N(p.width || 100, 5, 100)}%;max-width:100%;vertical-align:top;text-align:${al};box-sizing:border-box;${esc(bgcss(s))}padding:${N(s.padding,0,80)}px;border-radius:${N(s.radius,0,60)}px;opacity:${N(s.cardOpacity == null || s.cardOpacity === "" ? 100 : s.cardOpacity,10,100)/100};">${img}${cap}</div></div>`;
      }
      case 'button': {
        const pad = N(s.padding == null ? 10 : s.padding, 0, 80);
        const a = `display:inline-block;text-decoration:none;${C(s.bg) ? 'background:' + s.bg + ';' : ''}${tcss({ ...s, align: null })}padding:${pad}px ${pad * 2}px;border-radius:${N(s.radius, 0, 60)}px;`;
        return `<div style="text-align:${ALIGN.includes(s.align) ? s.align : 'left'};margin:${mar(s)}px 0;"><a href="${esc(url(p.href) || '#')}" target="_blank" rel="noopener" style="${a}">${esc(p.text)}</a></div>`;
      }
      case 'box': {
        const row = p.direction === 'row';
        const kids = (b.children || []).map(c => row ? `<div style="flex:1 1 200px;min-width:0;">${renderBlock(c)}</div>` : renderBlock(c)).join('\n');
        return `<div style="display:flex;flex-direction:${row ? 'row;flex-wrap:wrap' : 'column'};gap:${N(p.gap, 0, 80)}px;box-sizing:border-box;${tcss(s)}${bcss(s)}">\n${kids}\n</div>`;
      }
      case 'divider':
        return `<hr style="border:0;border-top:${N(p.thickness || 1, 1, 12)}px solid ${C(s.color) || '#374151'};margin:${mar(s)}px 0;">`;
      case 'spacer':
        return `<div style="height:${N(p.height || 24, 4, 200)}px;"></div>`;
      case 'steam': case 'spotify': case 'music': {
        const uid = Number(window.USER_ID || (typeof USER_ID !== 'undefined' ? USER_ID : 0));
        const o = b.type === 'steam' ? wopts(s, p, '#4ade80', 'Recently played on Steam')
          : b.type === 'spotify' ? wopts(s, p, '#1db954', '') : wopts(s, p, '#4ade80', '');
        const w = { steam: W_STEAM, spotify: W_SPOTIFY, music: W_MUSIC }[b.type](uid + "-" + String(b.id || "").replace(/[^a-zA-Z0-9_-]/g, ""), o, uid);
        return `<div style="display:flex;justify-content:${FLEX[s.align] || 'flex-start'};margin:${mar(s)}px 0;">\n${w}\n</div>`;
      }
    }
    return '';
  }

  function generate() {
    const g = page;
    const bodyCss = `margin:0;${bgcss(g) || 'background:#0f172a;'}min-height:100vh;color:${C(g.color) || '#e2e8f0'};font-family:${FONTS[g.font] || FONTS.sans};font-size:${N(g.fontSize || 16, 10, 28)}px;`;
    const wrapCss = `max-width:${N(g.maxWidth || 720, 320, 1400)}px;margin:0 auto;padding:${N(g.padding == null ? 24 : g.padding, 0, 80)}px;box-sizing:border-box;`;
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!--radius-blocks:${enc({ v: 1, page, children: root.children })}-->
</head>
<body style="${bodyCss}">
<div style="${wrapCss}">
${root.children.map(renderBlock).join('\n')}
</div>
</body>
</html>`;
  }

  function getCM() { const e = document.querySelector('.CodeMirror'); return e && e.CodeMirror; }
  function push() {
    clearTimeout(timer); timer = null;
    const cm = getCM(); if (!cm) return;
    lastHtml = generate();
    cm.setValue(lastHtml);
    cm.save();
    record();
  }
  const flush = () => { if (active && timer) push(); };

  function record() {
    const s = JSON.stringify({ page, children: root.children });
    if (s !== hist[hi]) {
      hist.length = hi + 1; hist.push(s); hi = hist.length - 1;
      if (hist.length > 100) { hist.shift(); hi--; }
    }
    updHist();
  }
  function updHist() {
    if (typeof undoBtn === 'undefined') return;
    undoBtn.disabled = hi <= 0; redoBtn.disabled = hi >= hist.length - 1;
  }
  function stepHist(d) {
    flush();
    const i = hi + d; if (i < 0 || i >= hist.length) return;
    hi = i;
    const o = JSON.parse(hist[hi]);
    page = Object.assign(defaultPage(), o.page || {});
    root = { children: o.children || [] }; sel = null;
    renderCanvas(); renderInspector(); push();
  }

  // ---------- UI ----------
  const css = document.createElement('style');
  css.textContent = `
#rb{position:absolute;inset:0;z-index:20;display:none;flex-direction:column;background:#111827;color:#e5e7eb;font:13px system-ui,sans-serif}
#rb.on{display:flex}#rb *{box-sizing:border-box}
.rb-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px;border-bottom:1px solid #374151;background:#1f2937}
.rb-bar small{color:#9ca3af;margin-right:4px}
.rb-chip{padding:5px 10px;border-radius:6px;background:#374151;border:0;color:#e5e7eb;font:inherit;cursor:grab;user-select:none}
.rb-chip:hover{background:#4b5563}
.rb-main{flex:1;min-height:0;display:flex}
.rb-canvas{flex:1;overflow:auto;padding:12px;min-width:0}
.rb-ins{width:250px;flex:none;border-left:1px solid #374151;overflow:auto;padding:12px;background:#1f2937}
.rb-list{min-height:30px;display:flex;flex-direction:column;gap:6px;border-radius:8px}
.rb-list.into{outline:2px dashed #4ade80;outline-offset:2px}
.rb-list.nested{margin-top:8px;padding:6px 0 0 10px;border-left:2px solid #374151}
.rb-row{border:1px solid #374151;border-radius:8px;background:#1f2937;padding:6px 8px}
.rb-row.sel{border-color:#4ade80}
.rb-row.before{box-shadow:0 -3px 0 #4ade80}.rb-row.after{box-shadow:0 3px 0 #4ade80}
.rb-head{display:flex;align-items:center;gap:8px;cursor:grab}
.rb-grip{color:#6b7280}.rb-name{font-weight:600}
.rb-sum{flex:1;min-width:0;color:#9ca3af;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rb-x{background:none;border:0;color:#9ca3af;cursor:pointer;padding:2px 5px;border-radius:4px;font:inherit}
.rb-x:hover{background:#374151;color:#fff}
.rb-page{display:block;width:100%;text-align:left;margin-bottom:8px;padding:6px 8px;border:1px dashed #4b5563;border-radius:8px;background:none;color:#9ca3af;font:inherit;cursor:pointer}
.rb-page.sel{border-color:#4ade80;color:#4ade80}
.rb-empty{color:#6b7280;padding:8px;text-align:center}
.rb-hint{color:#9ca3af;line-height:1.5}
.rb-ins h3{margin:0 0 10px;font-size:13px;color:#4ade80}
.rb-f{display:block;margin-bottom:10px}.rb-f>span{display:block;color:#9ca3af;margin-bottom:3px}
.rb-f input[type=text],.rb-f input[type=number],.rb-f textarea,.rb-f select{width:100%;background:#111827;color:#e5e7eb;border:1px solid #374151;border-radius:6px;padding:5px 7px;font:inherit}
.rb-f input[type=color]{width:44px;height:28px;padding:0;border:1px solid #374151;border-radius:6px;background:none}
.rb-f .unset{opacity:.35}.rb-crow{display:flex;gap:8px;align-items:center}
.rb-btn{width:100%;margin-bottom:10px;padding:6px;border:0;border-radius:6px;background:#374151;color:#e5e7eb;font:inherit;cursor:pointer}
.rb-btn:hover{background:#4b5563}
.rb-sw{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}
.rb-swatch{width:22px;height:22px;border-radius:50%;border:1px solid #6b7280;padding:0;cursor:pointer}
.rb-swatch:hover{transform:scale(1.15)}
.rb-crow input[type=text]{flex:1;min-width:0}
.rb-drop{border:2px dashed #4b5563;border-radius:8px;padding:8px}.rb-drop.over{border-color:#4ade80}
.rb-thumb{display:none;max-width:100%;max-height:90px;border-radius:6px;margin-bottom:6px;background:#111827}
.rb-warn{display:none;background:#78350f;color:#fde68a;border-radius:6px;padding:6px 8px;margin-bottom:10px;line-height:1.4}
.rb-themes{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.rb-theme{padding:6px 10px;border-radius:6px;border:1px solid #6b7280;font:inherit;font-weight:600;cursor:pointer}
.rb-chip:disabled{opacity:.4;cursor:default}
#rb button:focus-visible,#rb input:focus-visible,#rb select:focus-visible,#rb textarea:focus-visible,#rb .rb-row:focus-visible{outline:2px solid #4ade80;outline-offset:2px}
@media (pointer:coarse){.rb-x,.rb-chip,.rb-btn{padding:9px 12px}.rb-swatch{width:30px;height:30px}}
@media (max-width:760px){.rb-main{flex-direction:column}.rb-ins{width:auto;border-left:0;border-top:1px solid #374151;max-height:45%}}`;
  document.head.appendChild(css);

  function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  const host = document.getElementById('editor').parentElement;
  host.style.position = 'relative';
  const rb = el('div'); rb.id = 'rb';
  const bar = el('div', 'rb-bar');
  const canvas = el('div', 'rb-canvas');
  const ins = el('div', 'rb-ins');
  const main = el('div', 'rb-main');
  main.append(canvas, ins);
  rb.append(bar, main);
  host.appendChild(rb);

  bar.appendChild(el('small', '', 'Drag onto the canvas, or click to add:'));
  PALETTE.forEach(([key, label]) => {
    const c = el('button', 'rb-chip', label); c.type = 'button'; c.draggable = true;
    c.addEventListener('dragstart', e => { drag = { key }; e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData('text/plain', key); });
    c.addEventListener('dragend', clearDrop);
    c.addEventListener('click', () => {
      const node = make(key);
      const s = sel && sel !== 'page' && byId(sel);
      (s && s.children ? s.children : root.children).push(node);
      sel = node.id; changed();
    });
    bar.appendChild(c);
  });

  const backgroundBtn = el('button', 'rb-chip', 'Background');
  backgroundBtn.type = 'button'; backgroundBtn.style.cursor = 'pointer';
  backgroundBtn.addEventListener('click', () => { sel = 'page'; changed(); });
  bar.appendChild(backgroundBtn);

  const hs = el('span'); hs.style.cssText = 'margin-left:auto;display:flex;gap:6px';
  const undoBtn = el('button', 'rb-chip', '↶ Undo'); undoBtn.type = 'button'; undoBtn.style.cursor = 'pointer'; undoBtn.setAttribute('aria-label', 'Undo');
  const redoBtn = el('button', 'rb-chip', '↷ Redo'); redoBtn.type = 'button'; redoBtn.style.cursor = 'pointer'; redoBtn.setAttribute('aria-label', 'Redo');
  undoBtn.disabled = redoBtn.disabled = true;
  undoBtn.addEventListener('click', () => stepHist(-1));
  redoBtn.addEventListener('click', () => stepHist(1));
  hs.append(undoBtn, redoBtn); bar.appendChild(hs);

  function summary(b) {
    const p = b.props || {};
    if (b.type === 'heading' || b.type === 'text' || b.type === 'button') return String(p.text || '').slice(0, 50);
    if (b.type === 'image') return p.src ? p.src.split('/').pop() : 'no image yet';
    if (b.type === 'box') return (p.direction === 'row' ? 'columns' : 'stack') + ' · ' + (b.children || []).length + ' items';
    return '';
  }
  function clearDrop() {
    drag = null; drop = null;
    rb.querySelectorAll('.before,.after,.into').forEach(n => n.classList.remove('before', 'after', 'into'));
  }
  function doDrop() {
    if (!drag || !drop) return clearDrop();
    let node;
    if (drag.key) node = make(drag.key);
    else {
      node = byId(drag.move); if (!node) return clearDrop();
      const t = drop.rowId || drop.listId;
      if (t === node.id || contains(node, t)) return clearDrop();
      remove(node.id);
    }
    if (drop.rowId) { const f = locate(drop.rowId); f.arr.splice(f.idx + (drop.after ? 1 : 0), 0, node); }
    else (drop.listId === 'root' ? root.children : byId(drop.listId).children).push(node);
    sel = node.id; clearDrop(); changed();
  }

  function listEl(id, arr, nested) {
    const list = el('div', 'rb-list' + (nested ? ' nested' : ''));
    list.addEventListener('dragover', e => {
      if (!drag) return; e.preventDefault(); e.stopPropagation();
      rb.querySelectorAll('.before,.after,.into').forEach(n => n.classList.remove('before', 'after', 'into'));
      list.classList.add('into'); drop = { listId: id };
    });
    list.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); doDrop(); });
    arr.forEach(b => list.appendChild(rowEl(b)));
    return list;
  }

  function move(id, dir) {
    const f = locate(id); if (!f) return;
    const j = f.idx + dir; if (j < 0 || j >= f.arr.length) return;
    const t = f.arr[f.idx]; f.arr[f.idx] = f.arr[j]; f.arr[j] = t;
    sel = id; changed();
  }

  function rowEl(b) {
    const row = el('div', 'rb-row' + (sel === b.id ? ' sel' : ''));
    row.draggable = true; row.tabIndex = 0;
    row.addEventListener('keydown', e => {
      if (e.target !== row) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = b.id; changed(); }
      else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); move(b.id, e.key === 'ArrowUp' ? -1 : 1); }
    });
    const head = el('div', 'rb-head');
    head.append(el('span', 'rb-grip', '⋮⋮'), el('span', 'rb-name', b.type === 'box' && b.props.direction === 'row' ? 'Row' : LABEL[b.type]), el('span', 'rb-sum', summary(b)));
    const dup = el('button', 'rb-x', 'Copy'); dup.type = 'button'; dup.title = 'Duplicate';
    dup.addEventListener('click', e => { e.stopPropagation(); const f = locate(b.id); const c = reid(JSON.parse(JSON.stringify(b))); f.arr.splice(f.idx + 1, 0, c); sel = c.id; changed(); });
    const del = el('button', 'rb-x', '✕'); del.type = 'button'; del.title = 'Delete';
    del.addEventListener('click', e => { e.stopPropagation(); remove(b.id); if (sel === b.id) sel = null; changed(); });
    const mv = (lab, txt, dir) => { const x = el('button', 'rb-x', txt); x.type = 'button'; x.title = lab; x.setAttribute('aria-label', lab); x.addEventListener('click', e => { e.stopPropagation(); move(b.id, dir); }); return x; };
    dup.setAttribute('aria-label', 'Duplicate block'); del.setAttribute('aria-label', 'Delete block');
    head.append(mv('Move up', '↑', -1), mv('Move down', '↓', 1), dup, del);
    row.appendChild(head);
    if (b.children) row.appendChild(listEl(b.id, b.children, true));
    row.addEventListener('click', e => { e.stopPropagation(); sel = b.id; changed(); });
    row.addEventListener('dragstart', e => { e.stopPropagation(); drag = { move: b.id }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', b.id); });
    row.addEventListener('dragend', clearDrop);
    row.addEventListener('dragover', e => {
      if (!drag) return; e.preventDefault(); e.stopPropagation();
      const r = row.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
      rb.querySelectorAll('.before,.after,.into').forEach(n => n.classList.remove('before', 'after', 'into'));
      row.classList.add(after ? 'after' : 'before'); drop = { rowId: b.id, after };
    });
    row.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); doDrop(); });
    return row;
  }

  function renderCanvas() {
    canvas.innerHTML = '';
    const pg = el('button', 'rb-page' + (sel === 'page' ? ' sel' : ''), 'Page settings (background, font, width)');
    pg.type = 'button'; pg.addEventListener('click', e => { e.stopPropagation(); sel = 'page'; changed(); });
    canvas.appendChild(pg);
    const list = listEl('root', root.children, false);
    if (!root.children.length) list.appendChild(el('div', 'rb-empty', 'Drop your first block here.'));
    canvas.appendChild(list);
    canvas.onclick = () => { sel = null; changed(); };
  }

  const hex6 = v => (/^#[0-9a-f]{6}$/i.test(v) ? v : (/^#[0-9a-f]{3}$/i.test(v) ? '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3] : '#000000'));

  const SWATCHES = ['#ffffff', '#e2e8f0', '#94a3b8', '#475569', '#111827', '#000000', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];

  function colorField(d, obj) {
    const wrap = el('div', 'rb-f'); wrap.appendChild(el('span', '', d.l));
    const sw = el('div', 'rb-sw'), row = el('div', 'rb-crow');
    const pick = el('input'); pick.type = 'color'; pick.setAttribute('aria-label', d.l + ' picker');
    const hex = el('input'); hex.type = 'text'; hex.maxLength = 7; hex.placeholder = '#rrggbb'; hex.setAttribute('aria-label', d.l + ' hex code');
    const clr = el('button', 'rb-x', 'None'); clr.type = 'button'; clr.setAttribute('aria-label', 'Remove ' + d.l);
    const show = v => { pick.value = hex6(v); hex.value = C(v) ? v : ''; pick.classList.toggle('unset', !C(v)); };
    const set = v => { obj[d.k] = v; show(v); touch(); };
    show(obj[d.k]);
    SWATCHES.forEach(c => {
      const b = el('button', 'rb-swatch'); b.type = 'button'; b.style.background = c; b.title = c; b.setAttribute('aria-label', d.l + ' ' + c);
      b.addEventListener('click', () => set(c)); sw.appendChild(b);
    });
    pick.addEventListener('input', () => set(pick.value));
    hex.addEventListener('input', () => {
      let t = hex.value.trim(); if (t && t[0] !== '#') t = '#' + t;
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t)) { obj[d.k] = t; pick.value = hex6(t); pick.classList.remove('unset'); touch(); }
      else if (!t) { obj[d.k] = ''; pick.classList.add('unset'); touch(); }
    });
    clr.addEventListener('click', () => set(''));
    row.append(pick, hex, clr); wrap.append(sw, row);
    return wrap;
  }

  async function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || typeof createImageBitmap !== 'function') return file;
    let bmp; try { bmp = await createImageBitmap(file); } catch (e) { return file; }
    const sc = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    if (sc === 1 && file.size <= 2 * 1024 * 1024) { if (bmp.close) bmp.close(); return file; }
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); if (bmp.close) bmp.close();
    const blob = await new Promise(r => c.toBlob(r, file.type, 0.88));
    return blob && blob.size < file.size ? new File([blob], file.name, { type: file.type }) : file;
  }

  async function uploadImage(file) {
    if (!file || !file.type.startsWith('image/')) throw new Error('Please choose an image file.');
    if (file.size > 25 * 1024 * 1024) throw new Error('That image is over 25 MB.');
    file = await shrink(file);
    if (file.size > 5 * 1024 * 1024) throw new Error('That image is still over 5 MB after resizing. Try a smaller one.');
    const fd = new FormData(); fd.append('photo', file);
    const res = await fetch('api/upload_photo.php', { method: 'POST', body: fd });
    let data = {}; try { data = await res.json(); } catch (e) {}
    if (!res.ok || data.error || !data.url) throw new Error(data.error || 'Upload failed (' + res.status + ')');
    return data.url;
  }

  function imageField(d, obj) {
    const wrap = el('div', 'rb-f'); wrap.appendChild(el('span', '', d.l));
    const zone = el('div', 'rb-drop');
    const thumb = el('img', 'rb-thumb'); thumb.alt = '';
    const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.style.display = 'none';
    const pickBtn = el('button', 'rb-btn', 'Choose a picture…'); pickBtn.type = 'button';
    const tip = el('div', 'rb-hint', 'or drop an image here. Big photos are resized for you.');
    const link = el('input'); link.type = 'text'; link.placeholder = '…or paste an image link'; link.setAttribute('aria-label', d.l + ' link');
    const rem = el('button', 'rb-x', 'Remove picture'); rem.type = 'button';
    const msg = el('div', 'rb-hint'); msg.setAttribute('role', 'status');
    const paint = () => { const u = obj[d.k] || ''; thumb.style.display = u ? 'block' : 'none'; if (u) thumb.src = u; rem.style.display = u ? 'inline-block' : 'none'; };
    const go = async f => {
      msg.textContent = 'Uploading…';
      try { obj[d.k] = await uploadImage(f); link.value = obj[d.k]; msg.textContent = 'Uploaded.'; paint(); touch(); }
      catch (e) { msg.textContent = e.message; }
      file.value = '';
    };
    link.value = obj[d.k] || ''; paint();
    pickBtn.addEventListener('click', () => file.click());
    file.addEventListener('change', () => go(file.files[0]));
    zone.addEventListener('dragover', e => { if (e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files')) { e.preventDefault(); zone.classList.add('over'); } });
    zone.addEventListener('dragleave', () => zone.classList.remove('over'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('over'); if (e.dataTransfer.files[0]) go(e.dataTransfer.files[0]); });
    link.addEventListener('input', () => { obj[d.k] = link.value.trim(); paint(); touch(); });
    rem.addEventListener('click', () => { obj[d.k] = ''; link.value = ''; msg.textContent = ''; paint(); touch(); });
    zone.append(thumb, pickBtn, tip, link, rem, msg, file);
    wrap.appendChild(zone);
    return wrap;
  }

  function field(d, obj) {
    if (d.t === 'color') return colorField(d, obj);
    if (d.t === 'image') return imageField(d, obj);
    const wrap = el('label', 'rb-f'); wrap.appendChild(el('span', '', d.l));
    const v = obj[d.k]; let inp;
    if (d.t === 'area') { inp = el('textarea'); inp.rows = 4; inp.value = v == null ? '' : v; }
    else if (d.t === 'select') {
      inp = el('select');
      const L = OPT_LABELS[d.k] || {};
      d.o.forEach(o => { const op = el('option', '', L[o] || o); op.value = o; inp.appendChild(op); });
      inp.value = String(v == null ? d.o[0] : v);
    }
    else if (d.t === 'num') { inp = el('input'); inp.type = 'number'; inp.min = d.min; inp.max = d.max; inp.value = v == null ? '' : v; }
    else { inp = el('input'); inp.type = 'text'; inp.value = v == null ? '' : v; }
    wrap.appendChild(inp);
    inp.addEventListener('input', () => {
      let val = inp.value;
      if (d.t === 'num') val = val === '' ? '' : Number(val);
      if (d.k === 'level') val = Number(val);
      obj[d.k] = val; touch();
    });
    return wrap;
  }

  function ancestors(id, arr, acc) {
    arr = arr || root.children; acc = acc || [];
    for (const b of arr) {
      if (b.id === id) return acc;
      if (b.children) { const r = ancestors(id, b.children, acc.concat(b)); if (r) return r; }
    }
    return null;
  }
  function effColors(b) {
    let fg = C(page.color) || '#e2e8f0', bg = C(page.bg) || '#0f172a', unknown = !!cssUrl(page.bgImage);
    for (const x of (ancestors(b.id) || []).concat(b)) {
      const s = x.style || {};
      if (C(s.color)) fg = s.color;
      if (cssUrl(s.bgImage)) unknown = true;
      else if (C(s.bg)) { bg = s.bg; unknown = false; }
    }
    return { fg, bg, unknown };
  }
  function addWarn(compute) {
    const w = el('div', 'rb-warn'); w.setAttribute('role', 'status'); ins.appendChild(w);
    const upd = () => { const m = compute(); w.textContent = m || ''; w.style.display = m ? 'block' : 'none'; };
    warns.push(upd); upd();
  }

  function renderInspector() {
    ins.innerHTML = ''; warns = [];
    if (sel === 'page') {
      ins.appendChild(el('h3', '', 'Page'));
      ins.appendChild(el('p', 'rb-hint', 'Start from a theme, then tweak anything below:'));
      const th = el('div', 'rb-themes');
      THEMES.forEach(t => {
        const { name, ...rest } = t;
        const b = el('button', 'rb-theme', name); b.type = 'button';
        b.style.background = t.bg2 ? 'linear-gradient(135deg,' + t.bg + ',' + t.bg2 + ')' : t.bg; b.style.color = t.color;
        b.setAttribute('aria-label', 'Apply the ' + name + ' theme');
        b.addEventListener('click', () => { Object.assign(page, { bg: '', bg2: '', bgImage: '', font: 'sans' }, rest); changed(); });
        th.appendChild(b);
      });
      ins.appendChild(th);
      addWarn(() => {
        if (cssUrl(page.bgImage)) return '';
        const r = ratio(C(page.color) || '#e2e8f0', C(page.bg) || '#0f172a');
        return r < 4.5 ? 'Low contrast (' + r.toFixed(1) + ':1). Text may be hard to read. Pick colors that differ more in brightness.' : '';
      });
      const reset = el('button', 'rb-btn', 'Reset background');
      reset.type = 'button';
      reset.addEventListener('click', () => {
        Object.assign(page, { bg: defaultPage().bg, bg2: '', bgImage: '', bgSize: 'cover', bgPosition: 'center', bgRepeat: 'no-repeat' });
        changed();
      });
      ins.appendChild(reset);
      PAGE_FIELDS.forEach(d => ins.appendChild(field(d, page)));
      return;
    }
    const b = sel && byId(sel);
    if (!b) { ins.appendChild(el('p', 'rb-hint', 'Click a block to customize it. Drag blocks by their handle to reorder, or into a Row or Box to nest them. Press Delete to remove the selected block.')); return; }
    ins.appendChild(el('h3', '', b.type === 'box' && b.props.direction === 'row' ? 'Row' : LABEL[b.type]));
    if (['heading', 'text', 'button', 'box'].includes(b.type)) {
      addWarn(() => {
        const e = effColors(b); if (e.unknown) return '';
        const need = (b.type === 'heading' || N(b.style.fontSize, 0, 200) >= 24) ? 3 : 4.5;
        const r = ratio(e.fg, e.bg);
        return r < need ? 'Low contrast (' + r.toFixed(1) + ':1, aim for ' + need + ':1). Text may be hard to read. Try a lighter or darker color.' : '';
      });
    }
    if (b.type === 'steam' || b.type === 'spotify' || b.type === 'music') {
      addWarn(() => {
        const bg = C(b.style.bg) || '#1a1a2e';
        const r = Math.min(ratio(C(b.style.color) || '#e2e8f0', bg), ratio(C(b.style.subColor) || '#94a3b8', bg));
        return r < 4.5 ? 'Low contrast (' + r.toFixed(1) + ':1). The card text may be hard to read. Try a lighter or darker color.' : '';
      });
    }
    if (b.type === 'image') {
      addWarn(() => (b.props.src && !String(b.props.alt || '').trim()) ? 'Add a description so people using screen readers know what this picture shows.' : '');
    }
    if (b.type === 'steam' || b.type === 'spotify' || b.type === 'music') {
      ins.appendChild(el('p', 'rb-hint', 'Connect your account with the toolbar button first. The widget then updates itself on your profile.'));
    }
    FIELDS[b.type].forEach(d => ins.appendChild(field(d, d.s === 'props' ? b.props : b.style)));
  }

  function touch() { renderCanvas(); warns.forEach(f => f()); clearTimeout(timer); timer = setTimeout(push, 150); }
  function changed() {
    const a = document.activeElement, rowFocus = a && a.classList && a.classList.contains('rb-row');
    renderCanvas(); renderInspector();
    if (rowFocus) { const n = canvas.querySelector('.rb-row.sel'); if (n) n.focus(); }
    clearTimeout(timer); timer = setTimeout(push, 150);
  }

  // ---------- mode toggle ----------
  const saveBtn = document.getElementById('saveBtn');
  const toggle = el('button', 'px-3 py-1 bg-purple-600 rounded hover:bg-purple-500 text-sm font-semibold', '🧱 Blocks');
  toggle.id = 'blocksBtn'; toggle.type = 'button';
  saveBtn.parentElement.insertBefore(toggle, saveBtn);
  saveBtn.addEventListener('click', flush, true);

  function starter() {
    root = { children: [] }; page = defaultPage(); hist = []; hi = -1;
    const h = make('heading'); h.props.text = "Hi, I'm ..."; const t = make('text');
    root.children.push(h, t); sel = h.id;
  }
  function load(data) {
    page = Object.assign(defaultPage(), data.page || {}); hist = []; hi = -1;
    root = { children: (data.children || []).map(reid) }; sel = null;
  }

  function show() { active = true; rb.classList.add('on'); toggle.textContent = '</> Code'; renderCanvas(); renderInspector(); }
  function hide() { flush(); active = false; rb.classList.remove('on'); toggle.textContent = '🧱 Blocks'; const cm = getCM(); if (cm) cm.refresh(); }

  toggle.addEventListener('click', () => {
    if (active) return hide();
    const cm = getCM();
    if (!cm) { alert('The editor is still loading. Try again in a moment.'); return; }
    const cur = cm.getValue();
    if (lastHtml && cur === lastHtml) return show();   // nothing changed since the last blocks session

    const m = cur.match(RE); let data = null;
    if (m) { try { data = dec(m[1]); } catch (e) { data = null; } }

    if (data) {
      load(data);
      if (generate() !== cur && !confirm('This profile has HTML edits that blocks can’t represent. Switching to Blocks replaces them with the block layout. Continue?')) return;
      push(); return show();
    }
    const trivial = !cur.trim() || (cur.length < 250 && /New Profile/i.test(cur));
    if (!trivial && !confirm('This profile was written as HTML. Switching to Blocks starts a new block layout and replaces your HTML. Continue?')) return;
    starter(); push(); show();
  });

  // While Blocks is open, the "Insert at cursor" buttons add a block instead of editing the hidden HTML.
  [['steamInsertBtn', 'steam', 'steamModal'], ['musicInsertBtn', 'music', 'musicModal'],
   ['spotifyInsertBtn', 'spotify', 'spotifyModal'], ['uploadInsertBtn', 'image', 'uploadModal']].forEach(([btnId, key, modalId]) => {
    const b = document.getElementById(btnId); if (!b) return;
    b.addEventListener('click', e => {
      if (!active) return;
      e.stopImmediatePropagation();
      const node = make(key);
      if (key === 'image') { const u = document.getElementById('uploadUrl'); node.props.src = u ? u.value : ''; }
      const s = sel && sel !== 'page' && byId(sel);
      (s && s.children ? s.children : root.children).push(node);
      sel = node.id; changed();
      const m = document.getElementById(modalId); if (m) m.classList.add('hidden');
    }, true);
  });
  // Picking a template while in Blocks mode switches to the code view so you can see it.
  ['templateMinimal', 'templateDark', 'templateGamer'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', () => { if (active) hide(); }, true);
  });

  rb.tabIndex = -1;
  rb.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && !typing && e.key.toLowerCase() === 'z') { e.preventDefault(); stepHist(e.shiftKey ? 1 : -1); return; }
    if ((e.ctrlKey || e.metaKey) && !typing && e.key.toLowerCase() === 'y') { e.preventDefault(); stepHist(1); return; }
    if (e.key !== 'Delete' || !sel || sel === 'page' || typing) return;
    remove(sel); sel = null; changed();
  });
})();