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
    dpr: number;
  }>();
  const linenWeaveImg = new Image();
  linenWeaveImg.src = "/editorial/linen-weave-detail.webp";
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
      const crop = linenWeaveImg.naturalWidth * swatchCanvas.clientWidth / CANVAS_CSS / 720;
      const start = (linenWeaveImg.naturalWidth - crop) / 2;
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(linenWeaveImg, start, start, crop, crop, 0, 0, SWATCH_SIZE, SWATCH_SIZE);
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = isBack ? 0.55 : 1;
      ctx.drawImage(linenWeaveImg, start, start, crop, crop, 0, 0, SWATCH_SIZE, SWATCH_SIZE);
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
      dpr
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

  // Project strips of the front and reverse faces around the moving fold.
  function drawCurledFrame(bottomHex: string, topHex: string, progress: number) {
    if (!swatchCtx || !curlLayerCtx) return;
    const bottomBuf = getSwatchBuffers(bottomHex);
    const topBuf = getSwatchBuffers(topHex);
    const dpr = topBuf.dpr;
    const cx = SWATCH_OFFSET + SWATCH_SIZE / 2;
    const cy = SWATCH_OFFSET + SWATCH_SIZE / 2;

    swatchCtx.clearRect(0, 0, CANVAS_CSS, CANVAS_CSS);
    drawSwatchStackBack(swatchCtx);
    swatchCtx.save();
    swatchCtx.shadowColor = "rgba(26, 26, 24, 0.2)";
    swatchCtx.shadowBlur = 16;
    swatchCtx.shadowOffsetX = 2;
    swatchCtx.shadowOffsetY = 7;
    swatchCtx.drawImage(bottomBuf.frontSq, SWATCH_OFFSET, SWATCH_OFFSET, SWATCH_SIZE, SWATCH_SIZE);
    swatchCtx.restore();

    const uMax = 98;
    const R = 25;
    const arcLen = Math.PI * R;
    const uFold = uMax + 4 - progress * (uMax * 2 + arcLen + 22);

    swatchCtx.save();
    traceZigzagPath(swatchCtx, SWATCH_OFFSET, SWATCH_OFFSET, SWATCH_SIZE);
    swatchCtx.clip();
    swatchCtx.translate(cx, cy);
    swatchCtx.rotate(CURL_ANGLE);
    const underShadow = swatchCtx.createLinearGradient(uFold - 10, 0, uFold + 46, 0);
    underShadow.addColorStop(0, "rgba(20, 18, 15, 0.36)");
    underShadow.addColorStop(0.45, "rgba(20, 18, 15, 0.14)");
    underShadow.addColorStop(1, "rgba(20, 18, 15, 0)");
    swatchCtx.fillStyle = underShadow;
    swatchCtx.fillRect(uFold - 10, -120, 62, 240);
    swatchCtx.restore();

    curlLayerCtx.clearRect(0, 0, CANVAS_CSS, CANVAS_CSS);
    curlLayerCtx.save();
    curlLayerCtx.translate(cx, cy);
    curlLayerCtx.rotate(CURL_ANGLE);

    const step = 2.2;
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

      let xProj, z, stripW;
      if (d <= arcLen) {
        const phi = d / R;
        xProj = uFold + R * Math.sin(phi);
        z = R * (1 - Math.cos(phi));
        stripW = Math.max(0.75, step * Math.abs(Math.cos(phi)) + 0.7);
      } else {
        const tail = d - arcLen;
        xProj = uFold - tail;
        z = Math.max(10, 2 * R - tail * 0.16);
        stripW = step + 0.7;
      }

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

    const fadeAlpha = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : 1;
    swatchCtx.globalAlpha = fadeAlpha;
    swatchCtx.shadowColor = "rgba(20, 18, 15, 0.28)";
    swatchCtx.shadowBlur = 16;
    swatchCtx.shadowOffsetX = 6;
    swatchCtx.shadowOffsetY = 9;
    swatchCtx.drawImage(curlLayerCanvas, 0, 0, CANVAS_CSS, CANVAS_CSS);
    swatchCtx.restore();
  }

  function animateSwatchCurl(fromHex: string, toHex: string, isBackward: boolean) {
    stop();
    if (!linenWeaveImg.naturalWidth || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    swatchCanvas.hidden = false;
    swatchTexCache.clear();
    const duration = 900;
    const startTime = performance.now();

    const easePage = (x: number) => {
      const sine = -(Math.cos(Math.PI * x) - 1) / 2;
      const cubic = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      return sine * 0.65 + cubic * 0.35;
    };

    const tick = (now: number) => {
      const raw = Math.min(1, Math.max(0, now - startTime) / duration);
      const eased = Math.min(1, Math.max(0, easePage(raw)));

      if (!isBackward) {
        drawCurledFrame(toHex, fromHex, eased);
      } else {
        drawCurledFrame(fromHex, toHex, 1 - eased);
      }

      if (raw < 1) {
        swatchRafId = requestAnimationFrame(tick);
      } else {
        swatchRafId = 0;
        swatchCanvas.hidden = true;
      }
    };

    tick(startTime);
  }

  function stop() {
    cancelAnimationFrame(swatchRafId);
    swatchCanvas.hidden = true;
  }

  return { flip: animateSwatchCurl, stop };
}
