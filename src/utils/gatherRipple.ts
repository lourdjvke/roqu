// Exact Mach UI Component ("ripple-send") WebGL2 Gather & Chromatic Ripple Engine

const GATHER = {
  span: 420,
  reach: 1.15,
  in: 360,
  release: 220,
  run: 1100,
  ramp: 140,
  ringIn: 120,
  peek: 0.08,
  tight: 28,
  pull: 0.16,
  falloff: 0.45,
  haze: 16,
  crest: 22,
  trough: 8,
  wake: 14,
  split: 2,
};

const gClamp = (v: number, min = 0, max = 1) =>
  Math.min(Math.max(v, min), max);
const gEase = (t: number) => t * t * (3 - 2 * t);

const gSvgCache = new Map<string, HTMLImageElement>();
const gCleanCache = new WeakMap<object, { key: string; ok: boolean }>();
const gCorsImages = new Map<string, HTMLImageElement>();

function gVisibleColor(c: string): boolean {
  if (!c || c === 'transparent') return false;
  const m = /rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/.exec(c);
  if (m && parseFloat(m[1]) <= 0.002) return false;
  return !/rgba\(0,\s*0,\s*0,\s*0\)/.test(c);
}

function gSurfaceColor(el: HTMLElement | null): string {
  for (let a: HTMLElement | null = el; a; a = a.parentElement) {
    const c = getComputedStyle(a).backgroundColor;
    if (gVisibleColor(c)) return c;
  }
  return document.documentElement.classList.contains('dark')
    ? '#0a0b0e'
    : '#f3f4f7';
}

function gIsClean(source: CanvasImageSource & object, key = ''): boolean {
  if (!source) return false;
  const known = gCleanCache.get(source);
  if (known && known.key === key) return known.ok;
  let ok = false;
  try {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 1;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    if (pctx) {
      pctx.drawImage(source, 0, 0, 1, 1);
      pctx.getImageData(0, 0, 1, 1);
      ok = true;
    }
  } catch {
    ok = false;
  }
  try {
    gCleanCache.set(source, { key, ok });
  } catch {
    // Ignore WeakMap failure
  }
  return ok;
}

function gImageCopy(src: string): HTMLImageElement {
  let img = gCorsImages.get(src);
  if (!img) {
    if (gCorsImages.size > 120) gCorsImages.clear();
    img = new Image();
    try {
      const u = new URL(src, location.href);
      if (
        u.protocol !== 'data:' &&
        u.protocol !== 'blob:' &&
        u.origin !== location.origin
      ) {
        img.crossOrigin = 'anonymous';
      }
    } catch {
      // Ignore malformed URLs
    }
    img.decoding = 'async';
    img.src = src;
    gCorsImages.set(src, img);
  }
  return img;
}

function gDrawSvg(
  ctx: CanvasRenderingContext2D,
  svg: SVGSVGElement,
  color: string,
  box: { x: number; y: number; w: number; h: number },
  onStale?: () => void
) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(Math.max(1, box.w)));
  clone.setAttribute('height', String(Math.max(1, box.h)));
  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }
  const serialized = new XMLSerializer()
    .serializeToString(clone)
    .replace(/currentColor/g, color);
  const key = `${box.w.toFixed(1)}x${box.h.toFixed(1)}:${serialized}`;
  let img = gSvgCache.get(key);
  if (!img) {
    img = new Image();
    img.onload = () => onStale && onStale();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serialized);
    gSvgCache.set(key, img);
  }
  if (img.complete && img.naturalWidth > 0 && gIsClean(img, key)) {
    try {
      ctx.drawImage(img, box.x, box.y, box.w, box.h);
    } catch {
      // Ignore
    }
  } else if (!img.complete && onStale) {
    onStale();
  }
}

function gDrawDom(
  ctx: CanvasRenderingContext2D,
  root: HTMLElement,
  {
    origin,
    region,
    skip,
    onStale,
  }: {
    origin: { left: number; top: number };
    region: { left: number; top: number; right: number; bottom: number };
    skip: (el: Element) => boolean;
    onStale: () => void;
  }
) {
  const originX = origin.left;
  const originY = origin.top;
  const range = document.createRange();
  const intersects = (rect: DOMRect) =>
    !region ||
    (rect.right > region.left &&
      rect.left < region.right &&
      rect.bottom > region.top &&
      rect.top < region.bottom);

  const drawText = (
    node: Node,
    style: CSSStyleDeclaration,
    opacity: number
  ) => {
    const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter(
      (r) => r.width > 0.5 && r.height > 0.5
    );
    if (!rects.some(intersects)) return;
    const outText =
      style.textTransform === 'uppercase' ? text.toUpperCase() : text;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = style.color;
    const metrics = ctx.measureText('Hg');
    const ascent =
      metrics.fontBoundingBoxAscent || parseFloat(style.fontSize) * 0.82;
    const descent =
      metrics.fontBoundingBoxDescent || parseFloat(style.fontSize) * 0.18;
    const r = rects[0];
    if (r) {
      ctx.fillText(
        outText,
        r.left - originX,
        r.top - originY + (r.height + ascent - descent) / 2
      );
    }
    ctx.restore();
  };

  const walk = (el: Element, parentOpacity: number) => {
    if (skip && skip(el)) return;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    const opacity = parentOpacity * (parseFloat(style.opacity) || 0);
    if (opacity <= 0.002) return;

    const drawChildren = () => {
      for (const child of el.childNodes) {
        if (child.nodeType === 1) walk(child as Element, opacity);
        else if (child.nodeType === 3) drawText(child, style, opacity);
      }
    };

    if (style.display === 'contents') {
      drawChildren();
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0.05 || rect.height <= 0.05 || !intersects(rect)) return;
    const box = {
      x: rect.left - originX,
      y: rect.top - originY,
      w: rect.width,
      h: rect.height,
    };
    const radius = Math.min(
      parseFloat(style.borderTopLeftRadius) || 0,
      box.w / 2,
      box.h / 2
    );

    ctx.save();
    ctx.globalAlpha = opacity;
    if (
      style.backgroundClip !== 'text' &&
      gVisibleColor(style.backgroundColor)
    ) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(box.x, box.y, box.w, box.h, radius);
      else ctx.rect(box.x, box.y, box.w, box.h);
      ctx.fillStyle = style.backgroundColor;
      ctx.fill();
    }

    const bw = parseFloat(style.borderTopWidth) || 0;
    if (
      bw > 0 &&
      style.borderTopStyle !== 'none' &&
      gVisibleColor(style.borderTopColor)
    ) {
      ctx.beginPath();
      const bx = box.x + bw / 2;
      const by = box.y + bw / 2;
      const bww = Math.max(0, box.w - bw);
      const bhh = Math.max(0, box.h - bw);
      if (ctx.roundRect) {
        ctx.roundRect(bx, by, bww, bhh, Math.max(0, radius - bw / 2));
      } else {
        ctx.rect(bx, by, bww, bhh);
      }
      ctx.lineWidth = bw;
      ctx.strokeStyle = style.borderTopColor;
      ctx.stroke();
    }

    if (el instanceof HTMLCanvasElement) {
      if (el.width > 0 && el.height > 0 && gIsClean(el)) {
        try {
          ctx.drawImage(el, box.x, box.y, box.w, box.h);
        } catch {
          // Ignore
        }
      }
      ctx.restore();
      return;
    }

    if (el instanceof HTMLImageElement) {
      const src = el.currentSrc || el.src;
      if (src) {
        const safeImg =
          el.complete && el.naturalWidth > 0 && gIsClean(el, src)
            ? el
            : gImageCopy(src);
        if (
          safeImg.complete &&
          safeImg.naturalWidth > 0 &&
          gIsClean(safeImg, src)
        ) {
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(box.x, box.y, box.w, box.h, radius);
          else ctx.rect(box.x, box.y, box.w, box.h);
          ctx.clip();
          try {
            ctx.drawImage(safeImg, box.x, box.y, box.w, box.h);
          } catch {
            // Ignore
          }
        }
      }
      ctx.restore();
      return;
    }

    if (el instanceof HTMLInputElement) {
      const txt = el.value || el.placeholder || '';
      if (txt) {
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        ctx.fillStyle = el.value ? style.color : '#8a8a93';
        ctx.textBaseline = 'middle';
        const padL = parseFloat(style.paddingLeft) || 0;
        ctx.fillText(txt, box.x + padL, box.y + box.h / 2);
      }
      ctx.restore();
      return;
    }

    if (el instanceof SVGSVGElement) {
      ctx.restore();
      gDrawSvg(ctx, el, style.color, box, onStale);
      return;
    }

    const clips =
      el !== root &&
      style.overflow !== 'visible' &&
      el !== document.body &&
      el !== document.documentElement;
    if (clips) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(box.x, box.y, box.w, box.h, radius);
      else ctx.rect(box.x, box.y, box.w, box.h);
      ctx.clip();
    }
    ctx.restore();
    drawChildren();
  };

  walk(root, 1);
  ctx.globalAlpha = 1;
}

const GATHER_VS = `#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const GATHER_FS = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uPage;
uniform vec2 uRes;
uniform float uDpr;
uniform vec2 uO;
uniform float uSpan, uReach, uScale, uGather, uHaze, uFront, uWidth, uRing;
uniform vec2 uLean;
uniform vec4 uWave;
uniform float uSplit;
uniform vec4 uKeep;
uniform float uKeepR;

vec4 page(vec2 p, float lod) {
  return textureLod(uPage, clamp(p / uRes, vec2(0.0), vec2(1.0)), lod);
}

vec4 soft(vec2 p, float r) {
  if (r < 0.4) return page(p, 0.0);
  float lod = max(0.0, log2(r * uDpr / 5.0));
  vec4 acc = page(p, lod);
  for (int i = 1; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996;
    acc += page(p + vec2(cos(a), sin(a)) * sqrt(fi / 16.0) * r, lod);
  }
  return acc / 16.0;
}

void main() {
  vec2 px = vUV * uRes;
  vec2 d = px - uO;
  float dist = length(d);
  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0);
  float within = 1.0 - smoothstep(0.6 * uReach, uReach, dist);
  float near = exp(-dist / (uLean.y * uSpan));
  vec2 move = d * uGather * uLean.x * near;
  float blur = uHaze * uWave.x * uScale * near * near * smoothstep(48.0, 48.0 + 0.22 * uSpan, dist);
  float u = (dist - uFront) / uWidth;
  float crest = exp(-u * u);
  float trough = exp(-pow((u + 2.6) / 1.4, 2.0));
  move -= dir * (crest * uWave.y - trough * uWave.z) * uRing * uScale;
  blur += uWave.w * uScale * uRing * exp(-pow((u * 0.5 + 0.2) / 0.9, 2.0));
  move *= within;
  blur *= within;
  float shown = smoothstep(0.2, 1.2, length(move) + blur);
  if (uKeep.z > 0.0) {
    vec2 q = abs(px - uKeep.xy) - uKeep.zw + uKeepR;
    shown *= smoothstep(-0.5, 0.5, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uKeepR);
  }
  if (shown <= 0.0) { outColor = vec4(0.0); return; }
  vec2 sp = px + move;
  vec4 col = soft(sp, blur);
  float split = crest * uRing * uSplit * uScale * within;
  if (split > 0.3) {
    float lod = max(0.0, log2(blur * uDpr / 5.0));
    col.r = page(sp + dir * split, lod).r;
    col.b = page(sp - dir * split, lod).b;
  }
  outColor = vec4(col.rgb * shown, shown);
}`;

interface GatherField {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  at: Record<string, WebGLUniformLocation | null>;
  tex: WebGLTexture | null;
  tw: number;
  th: number;
  picture: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  run: { end: () => void; gather: number } | null;
}

const FIELD_KEY = '__MACH_GATHER_FIELD__';

function getGatherField(): GatherField | null {
  const g = globalThis as Record<string, unknown>;
  const existing = g[FIELD_KEY] as GatherField | null | undefined;
  if (existing && existing.gl && !existing.gl.isContextLost()) return existing;
  if (existing === null) g[FIELD_KEY] = undefined;

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  const picture = document.createElement('canvas');
  const ctx = picture.getContext('2d');
  if (!gl || !ctx) {
    g[FIELD_KEY] = null;
    return null;
  }

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };

  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, GATHER_VS));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, GATHER_FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    g[FIELD_KEY] = null;
    return null;
  }

  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const attr = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(gl.getUniformLocation(prog, 'uPage'), 0);

  const at: Record<string, WebGLUniformLocation | null> = {};
  for (const n of [
    'uRes',
    'uDpr',
    'uO',
    'uSpan',
    'uReach',
    'uScale',
    'uGather',
    'uHaze',
    'uFront',
    'uWidth',
    'uRing',
    'uLean',
    'uWave',
    'uSplit',
    'uKeep',
    'uKeepR',
  ]) {
    at[n] = gl.getUniformLocation(prog, n);
  }

  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('data-glass-skip', '');
  canvas.style.cssText =
    'position:fixed;z-index:9990;pointer-events:none;margin:0';

  const field: GatherField = {
    canvas,
    gl,
    at,
    tex: null,
    tw: 0,
    th: 0,
    picture,
    ctx,
    run: null,
  };

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (field.run) field.run.end();
    if (g[FIELD_KEY] === field) g[FIELD_KEY] = undefined;
  });

  g[FIELD_KEY] = field;
  return field;
}

function triggerFallbackRing(x: number, y: number, color = '#fb8a2e') {
  const ring = document.createElement('div');
  ring.setAttribute('aria-hidden', 'true');
  ring.style.cssText = `
    position: fixed;
    left: ${x}px;
    top: ${y}px;
    width: 24px;
    height: 24px;
    margin-left: -12px;
    margin-top: -12px;
    border-radius: 9999px;
    pointer-events: none;
    z-index: 9990;
    border: 2.5px solid ${color};
    box-shadow: 0 0 24px ${color}88;
  `;
  document.body.appendChild(ring);
  ring.animate(
    [
      { transform: 'scale(0.6)', opacity: 0.9 },
      { transform: 'scale(14)', opacity: 0 },
    ],
    { duration: 680, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
  ).onfinish = () => ring.remove();
}

export function triggerGatherRipple(
  point: { x: number; y: number },
  options: {
    keep?: HTMLElement | null;
    span?: number;
    surface?: HTMLElement | null;
    skip?: (el: Element) => boolean;
    accentColor?: string;
  } = {}
): (() => void) | null {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    const f = getGatherField();
    if (!f) {
      triggerFallbackRing(point.x, point.y, options.accentColor);
      return null;
    }

    const { canvas, gl, at, picture, ctx } = f;
    const span = Math.max(120, options.span || GATHER.span);
    const reach = span * GATHER.reach;
    const left = Math.max(0, Math.floor(point.x - reach));
    const top = Math.max(0, Math.floor(point.y - reach));
    const right = Math.min(innerWidth, Math.ceil(point.x + reach));
    const bottom = Math.min(innerHeight, Math.ceil(point.y + reach));
    const w = right - left;
    const h = bottom - top;
    if (w < 8 || h < 8) return null;

    const dpr = Math.min(2, devicePixelRatio || 1);
    const from = f.run ? f.run.gather : 0;
    if (f.run) f.run.end();

    const skip = (el: Element) =>
      el.hasAttribute('data-glass-skip') || Boolean(options.skip?.(el));
    let stale = false;

    const take = () => {
      stale = false;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = gSurfaceColor(options.surface || document.body);
      ctx.fillRect(0, 0, w, h);
      gDrawDom(ctx, document.body, {
        origin: { left, top },
        region: { left, top, right, bottom },
        skip,
        onStale: () => {
          stale = true;
        },
      });
      if (!gIsClean(picture)) return false;
      gl.bindTexture(gl.TEXTURE_2D, f.tex);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        picture
      );
      gl.generateMipmap(gl.TEXTURE_2D);
      return true;
    };

    picture.width = Math.round(w * dpr);
    picture.height = Math.round(h * dpr);
    canvas.width = picture.width;
    canvas.height = picture.height;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${top}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);

    if (!f.tex || f.tw !== picture.width || f.th !== picture.height) {
      if (f.tex) gl.deleteTexture(f.tex);
      f.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, f.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR
      );
      gl.texStorage2D(
        gl.TEXTURE_2D,
        Math.floor(Math.log2(Math.max(picture.width, picture.height))) + 1,
        gl.RGBA8,
        picture.width,
        picture.height
      );
      f.tw = picture.width;
      f.th = picture.height;
    } else {
      gl.bindTexture(gl.TEXTURE_2D, f.tex);
    }

    if (!take()) {
      triggerFallbackRing(point.x, point.y, options.accentColor);
      return null;
    }

    const scale = gClamp(span / 600, 0.25, 1);
    const width = (0.5 * reach) / Math.sqrt(GATHER.tight);
    gl.uniform2f(at.uRes, w, h);
    gl.uniform1f(at.uDpr, dpr);
    gl.uniform2f(at.uO, point.x - left, point.y - top);
    gl.uniform1f(at.uSpan, span);
    gl.uniform1f(at.uReach, reach);
    gl.uniform1f(at.uScale, scale);
    gl.uniform1f(at.uWidth, width);
    gl.uniform2f(at.uLean, GATHER.pull, GATHER.falloff);
    gl.uniform4f(
      at.uWave,
      GATHER.haze,
      GATHER.crest,
      GATHER.trough,
      GATHER.wake
    );
    gl.uniform1f(at.uSplit, GATHER.split);

    const keepR = options.keep
      ? parseFloat(getComputedStyle(options.keep).borderTopLeftRadius) || 0
      : 0;
    const updateKeep = () => {
      if (!options.keep || !options.keep.isConnected) return;
      const kr = options.keep.getBoundingClientRect();
      gl.uniform4f(
        at.uKeep,
        kr.left + kr.width / 2 - left,
        kr.top + kr.height / 2 - top,
        kr.width / 2,
        kr.height / 2
      );
      gl.uniform1f(at.uKeepR, Math.min(kr.width / 2, kr.height / 2, keepR));
    };
    gl.uniform4f(at.uKeep, 0, 0, 0, 0);
    gl.uniform1f(at.uKeepR, 0);
    updateKeep();

    const began = performance.now();
    let ended = false;
    let rafId = 0;
    let top0 = 1;

    const end = () => {
      if (ended) return;
      ended = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.remove();
      if (f.run === run) f.run = null;
    };

    const run = { end, gather: from };
    f.run = run;

    const tick = () => {
      if (ended) return;
      const t = performance.now() - began;
      if (stale) take();
      updateKeep();

      let frame: { gather: number; haze: number; front: number; ring: number };
      if (t < GATHER.in) {
        const pull = t / GATHER.in;
        top0 = from + (1 - from) * gEase(pull) * pull;
        frame = { gather: top0, haze: top0, front: 0, ring: 0 };
      } else {
        const since = t - GATHER.in;
        const k = gClamp(since / GATHER.run);
        if (k >= 1) {
          end();
          return;
        }
        const gather =
          top0 * Math.pow(Math.max(0, 1 - since / GATHER.release), 2);
        const front =
          (GATHER.peek + (1 - GATHER.peek) * (1 - Math.pow(1 - k, 2.4))) * reach;
        const ring =
          Math.pow(1 - k, 1.2) *
          gEase(gClamp(since / GATHER.ramp)) *
          gEase(gClamp(since / GATHER.ringIn));
        frame = { gather, haze: gather, front, ring };
      }

      run.gather = frame.gather;
      gl.uniform1f(at.uGather, frame.gather);
      gl.uniform1f(at.uHaze, frame.haze);
      gl.uniform1f(at.uFront, frame.front);
      gl.uniform1f(at.uRing, frame.ring);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafId = requestAnimationFrame(tick);
    };

    document.body.appendChild(canvas);
    rafId = requestAnimationFrame(tick);
    return end;
  } catch {
    triggerFallbackRing(point.x, point.y, options.accentColor);
    return null;
  }
}
