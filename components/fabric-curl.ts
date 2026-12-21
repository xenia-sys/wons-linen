// Cylindrical page curl adapted from wons-fashion-linen. The extra canvas
// space above and to the left accommodates the lifted corner.
export function createFabricCurl(swatchCanvas: HTMLCanvasElement) {
  const SWATCH_SIZE = 136;
  const CANVAS_CSS = 264;
  const SWATCH_OFFSET = 104;
  const BUF_SIZE = 204;
  const CURL_ANGLE = (42 * Math.PI) / 180;
  const swatchTexCache = new Map<string, {
    frontSq: HTMLCanvasElement;
    frontRot: HTMLCanvasElement;
    backRot: HTMLCanvasElement;
  }>();
  const linenWeaveImg = new Image();
  let sampleWidth = 136;
  let current = "";
  const base = document.createElement("canvas");
  const baseCtx = base.getContext("2d")!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  swatchCanvas.width = CANVAS_CSS * dpr;
  swatchCanvas.height = CANVAS_CSS * dpr;
  const swatchCtx = swatchCanvas.getContext("2d")!;
  swatchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const curlLayerCanvas = document.createElement("canvas");
  curlLayerCanvas.width = CANVAS_CSS * dpr;
  curlLayerCanvas.height = CANVAS_CSS * dpr;
  const curlLayerCtx = curlLayerCanvas.getContext("2d")!;
  curlLayerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  base.width = swatchCanvas.width;
  base.height = swatchCanvas.height;
  baseCtx.scale(dpr, dpr);
  let swatchRafId = 0;
  function traceZigzagPath(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
    const teeth = 24;
    const step = size / teeth;
    const depth = size * 0.028;
    ctx.beginPath();

    ctx.moveTo(x, y + depth);
    for (let i = 0; i < teeth; i++) {
      ctx.lineTo(x + (i + 0.5) * step, y);
      ctx.lineTo(x + (i + 1) * step, y + depth);
    }

    for (let i = 0; i < teeth; i++) {
      ctx.lineTo(x + size - depth, y + (i + 0.5) * step);
      ctx.lineTo(x + size, y + (i + 1) * step);
    }

    for (let i = teeth; i > 0; i--) {
      ctx.lineTo(x + (i - 0.5) * step, y + size - depth);
      ctx.lineTo(x + (i - 1) * step, y + size);
    }

    for (let i = teeth; i > 0; i--) {
      ctx.lineTo(x + depth, y + (i - 0.5) * step);
      ctx.lineTo(x, y + (i - 1) * step);
    }
    ctx.closePath();
  }

  function lightenHex(hex: string, amount: number) {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.min(255, ((num >> 16) & 255) + Math.round((255 - ((num >> 16) & 255)) * amount));
    const g = Math.min(255, ((num >> 8) & 255) + Math.round((255 - ((num >> 8) & 255)) * amount));
    const b = Math.min(255, (num & 255) + Math.round((255 - (num & 255)) * amount));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function createSquareSwatchCanvas(hex: string, isBack: boolean) {
    const c = document.createElement("canvas");
    c.width = SWATCH_SIZE * dpr;
    c.height = SWATCH_SIZE * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);

    ctx.save();
    traceZigzagPath(ctx, 0, 0, SWATCH_SIZE);
    ctx.clip();

    ctx.fillStyle = isBack ? lightenHex(hex, 0.24) : hex;
    ctx.fillRect(0, 0, SWATCH_SIZE, SWATCH_SIZE);

    {
      // Match the close crop of the resting CSS sample.
      const fraction = sampleWidth / 720;
      const { naturalWidth: w, naturalHeight: h } = linenWeaveImg;
      const crop = [(1 - fraction) * w / 2, (1 - fraction) * h / 2, w * fraction, h * fraction] as const;
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(linenWeaveImg, ...crop, 0, 0, SWATCH_SIZE, SWATCH_SIZE);
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = isBack ? 0.55 : 1;
      ctx.drawImage(linenWeaveImg, ...crop, 0, 0, SWATCH_SIZE, SWATCH_SIZE);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }

    const cornerGrad = ctx.createLinearGradient(0, 0, SWATCH_SIZE * 0.55, SWATCH_SIZE * 0.55);
    cornerGrad.addColorStop(0, "rgba(20, 18, 15, 0.12)");
    cornerGrad.addColorStop(0.45, "rgba(20, 18, 15, 0.02)");
    cornerGrad.addColorStop(1, "rgba(20, 18, 15, 0)");
    ctx.fillStyle = cornerGrad;
    ctx.fillRect(0, 0, SWATCH_SIZE, SWATCH_SIZE);
    ctx.restore();
    return c;
  }

  function getSwatchBuffers(hex: string) {
    const cached = swatchTexCache.get(hex);
    if (cached) return cached;

    const frontSq = createSquareSwatchCanvas(hex, false);
    const backSq = createSquareSwatchCanvas(hex, true);

    const makeRotated = (sq: HTMLCanvasElement) => {
      const rot = document.createElement("canvas");
      rot.width = BUF_SIZE * dpr;
      rot.height = BUF_SIZE * dpr;
      const rctx = rot.getContext("2d")!;
      rctx.scale(dpr, dpr);
      rctx.translate(BUF_SIZE / 2, BUF_SIZE / 2);
      rctx.rotate(-CURL_ANGLE);
      rctx.drawImage(sq, -SWATCH_SIZE / 2, -SWATCH_SIZE / 2, SWATCH_SIZE, SWATCH_SIZE);
      return rot;
    };

    const bundle = {
      frontSq,
      frontRot: makeRotated(frontSq),
      backRot: makeRotated(backSq),
    };
    swatchTexCache.set(hex, bundle);
    return bundle;
  }
  function drawSwatchStackBack(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.shadowColor = "rgba(26, 26, 24, 0.22)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 8;
    traceZigzagPath(ctx, SWATCH_OFFSET + 5, SWATCH_OFFSET + 5, SWATCH_SIZE);
    ctx.fillStyle = "#eae4d9";
    ctx.fill();
    ctx.restore();
  }

  // Keep the stationary sheet and its shadows out of the animation loop.
  function paintBase(hex: string) {
    baseCtx.clearRect(0, 0, CANVAS_CSS, CANVAS_CSS);
    drawSwatchStackBack(baseCtx);
    baseCtx.drawImage(getSwatchBuffers(hex).frontSq, SWATCH_OFFSET, SWATCH_OFFSET, SWATCH_SIZE, SWATCH_SIZE);
  }

  function showBase() {
    swatchCtx.clearRect(0, 0, CANVAS_CSS, CANVAS_CSS);
    swatchCtx.drawImage(base, 0, 0, CANVAS_CSS, CANVAS_CSS);
  }

  function drawCurledFrame(topHex: string, progress: number) {
    const topBuf = getSwatchBuffers(topHex);
    const cx = SWATCH_OFFSET + SWATCH_SIZE / 2;
    const cy = cx;
    showBase();
    const uMax = 98;
    const R = 25;
    const arcLen = Math.PI * R;
    // Stop the fold before the reflected tip reaches the canvas boundary.
    const uFold = uMax + 2 - progress * 136;

    swatchCtx.save();
    traceZigzagPath(swatchCtx, SWATCH_OFFSET, SWATCH_OFFSET, SWATCH_SIZE);
    swatchCtx.clip();
    swatchCtx.translate(cx, cy);
    swatchCtx.rotate(CURL_ANGLE);
    const underShadow = swatchCtx.createLinearGradient(uFold - 10, 0, uFold + 46, 0);
    underShadow.addColorStop(0, "rgba(20, 18, 15, 0.36)");
    underShadow.addColorStop(0.45, "rgba(20, 18, 15, 0.14)");
    underShadow.addColorStop(1, "rgba(20, 18, 15, 0)");
    swatchCtx.globalAlpha = Math.min(1, (1 - progress) / 0.34);
    swatchCtx.fillStyle = underShadow;
    swatchCtx.fillRect(uFold - 10, -120, 62, 240);
    swatchCtx.restore();

    curlLayerCtx.clearRect(0, 0, CANVAS_CSS, CANVAS_CSS);
    curlLayerCtx.save();
    curlLayerCtx.translate(cx, cy);
    curlLayerCtx.rotate(CURL_ANGLE);

    const step = 2.8;
    const halfBuf = BUF_SIZE / 2;

    const flatEnd = Math.min(BUF_SIZE, Math.max(0, uFold + halfBuf));
    if (flatEnd > 0.5) {
      curlLayerCtx.drawImage(
        topBuf.frontRot,
        0, 0, flatEnd * dpr, BUF_SIZE * dpr,
        -halfBuf, -halfBuf, flatEnd, BUF_SIZE
      );
    }

    const frontStart = Math.max(0, Math.floor((uFold + halfBuf) / step) * step);
    const halfArc = arcLen / 2;
    for (let sx = frontStart; sx < BUF_SIZE; sx += step) {
      const u = sx - halfBuf;
      const d = u - uFold;
      if (d < 0) continue;
      if (d > halfArc) break;
      const phi = d / R;
      const xProj = uFold + R * Math.sin(phi);
      const z = R * (1 - Math.cos(phi));
      const stripW = Math.max(0.75, step * Math.cos(phi) + 0.65);
      const scaleY = 1 + z * 0.0024;
      const yLift = -z * 0.14;

      curlLayerCtx.drawImage(
        topBuf.frontRot,
        sx * dpr, 0, Math.min(step + 0.9, BUF_SIZE - sx) * dpr, BUF_SIZE * dpr,
        xProj, -halfBuf * scaleY + yLift, stripW, BUF_SIZE * scaleY
      );
    }

    for (let sx = frontStart; sx < BUF_SIZE; sx += step) {
      const u = sx - halfBuf;
      const d = u - uFold;
      if (d < halfArc) continue;

      if (d >= arcLen) {
        // The rest of the reverse face is flat. Mirror it in a single draw.
        const width = BUF_SIZE - sx;
        curlLayerCtx.save();
        curlLayerCtx.translate(uFold - (d - arcLen), -7);
        curlLayerCtx.scale(-1, 1.12);
        curlLayerCtx.drawImage(topBuf.backRot, sx * dpr, 0, width * dpr, BUF_SIZE * dpr,
          0, -halfBuf, width, BUF_SIZE);
        curlLayerCtx.restore();
        break;
      }
      const phi = d / R;
      const xProj = uFold + R * Math.sin(phi);
      const z = R * (1 - Math.cos(phi));
      const stripW = Math.max(0.75, step * Math.abs(Math.cos(phi)) + 0.7);
      const scaleY = 1 + z * 0.0024;
      const yLift = -z * 0.14;

      curlLayerCtx.save();
      curlLayerCtx.translate(xProj, yLift);
      curlLayerCtx.scale(-1, scaleY);
      curlLayerCtx.drawImage(
        topBuf.backRot,
        sx * dpr, 0, Math.min(step + 0.9, BUF_SIZE - sx) * dpr, BUF_SIZE * dpr,
        0, -halfBuf, stripW, BUF_SIZE
      );
      curlLayerCtx.restore();
    }

    curlLayerCtx.globalCompositeOperation = "source-atop";
    const foldLight = curlLayerCtx.createLinearGradient(uFold - 22, 0, uFold + R + 4, 0);
    foldLight.addColorStop(0, "rgba(20, 18, 15, 0)");
    foldLight.addColorStop(0.32, "rgba(20, 18, 15, 0.22)");
    foldLight.addColorStop(0.68, "rgba(255, 255, 255, 0.26)");
    foldLight.addColorStop(0.92, "rgba(20, 18, 15, 0.16)");
    foldLight.addColorStop(1, "rgba(20, 18, 15, 0.34)");
    curlLayerCtx.fillStyle = foldLight;
    curlLayerCtx.fillRect(uFold - 24, -140, R + 32, 280);
    curlLayerCtx.globalCompositeOperation = "source-over";
    curlLayerCtx.restore();

    swatchCtx.save();

    const fadeAlpha = Math.min(1, (1 - progress) / 0.34);
    swatchCtx.globalAlpha = fadeAlpha;
    swatchCtx.shadowColor = "rgba(20, 18, 15, 0.28)";
    swatchCtx.shadowBlur = 16;
    swatchCtx.shadowOffsetX = 6;
    swatchCtx.shadowOffsetY = 9;
    swatchCtx.drawImage(curlLayerCanvas, 0, 0, CANVAS_CSS, CANVAS_CSS);
    swatchCtx.restore();
  }

  function rest() {
    paintBase(current);
    showBase();
    swatchCanvas.hidden = false;
  }

  let ready = false;
  function init(initial: string) {
    current = initial;
    linenWeaveImg.onload = () => {
      ready = true;
      rest();
    };
    linenWeaveImg.src = "/editorial/linen-weave-detail.webp";
  }

  const observer = new ResizeObserver(([entry]) => {
    const width = Math.round(entry.contentRect.width);
    if (!width || width === sampleWidth) return;
    sampleWidth = width;
    swatchTexCache.clear();
    if (ready && !swatchRafId) rest();
  });
  observer.observe(swatchCanvas.parentElement!);

  function flip(from: string, to: string, backward: boolean) {
    current = to;
    if (!ready) return;
    const interrupted = !!swatchRafId;
    cancelAnimationFrame(swatchRafId);
    swatchRafId = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rest();
      return;
    }
    const duration = interrupted ? 300 : 480;
    const start = performance.now();
    const top = backward ? to : from;
    paintBase(backward ? from : to);
    const tick = (now: number) => {
      const t = Math.max(0, (now - start) / duration);
      if (t >= 1) {
        swatchRafId = 0;
        rest();
        return;
      }
      // Start moving immediately, then settle softly.
      const progress = t + 0.22 * t * (1 - t);
      drawCurledFrame(top, backward ? 1 - progress : progress);
      swatchRafId = requestAnimationFrame(tick);
    };
    swatchRafId = requestAnimationFrame(tick);
  }

  function stop() {
    observer.disconnect();
    linenWeaveImg.onload = null;
    cancelAnimationFrame(swatchRafId);
    swatchCanvas.hidden = true;
  }

  return { init, flip, stop };
}
