export interface SlipImageOptions {
  instituteName: string;
  eventName: string;
  eventDate: string;
  registrationId: string;
  status?: 'success' | 'updated' | 'locked' | 'closed' | 'error';
}

export function buildSlipFilename(registrationId: string, eventName: string): string {
  const safeEvent = String(eventName || 'Registration-Slip')
    .trim()
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const safeId = String(registrationId || 'SLIP')
    .trim()
    .replace(/[^A-Za-z0-9_-]+/g, '');
  const prefix = safeEvent || 'Registration-Slip';
  return safeId ? `${prefix}-${safeId}.png` : `${prefix}.png`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function wrapTextLines(
  ctx: Pick<CanvasRenderingContext2D, 'measureText'>,
  text: string,
  maxWidth: number,
): string[] {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export function renderSlipToCanvas(options: SlipImageOptions): HTMLCanvasElement {
  const width = 900;
  const cardX = 56;
  const cardW = width - cardX * 2;
  const fontFamily = '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
  const isLong = options.eventName.trim().length > 26;
  const titleFontSize = isLong ? 38 : 50;

  // Measure title wrapping before sizing the final canvas
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  let titleLines = [options.eventName.trim() || 'Registration'];
  if (measureCtx) {
    measureCtx.font = `800 ${titleFontSize}px ${fontFamily}`;
    titleLines = wrapTextLines(measureCtx, options.eventName, cardW - 96);
  }
  const titleLineHeight = isLong ? 46 : 58;
  const headerH = 178 + titleLines.length * titleLineHeight;
  const height = 56 + headerH + 340 + 56;

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.scale(scale, scale);

  // Page backdrop
  ctx.fillStyle = '#f3f6fb';
  ctx.fillRect(0, 0, width, height);

  // Outer card with subtle shadow
  const cardY = 56;
  const cardH = height - 112;
  ctx.save();
  ctx.shadowColor = 'rgba(7, 44, 86, 0.14)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.strokeStyle = '#dbe4ee';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Clip header inside rounded card corners
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.clip();

  // Royal navy gradient header
  const headerGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + headerH);
  headerGrad.addColorStop(0, '#072c56');
  headerGrad.addColorStop(0.5, '#0c467e');
  headerGrad.addColorStop(1, '#093664');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(cardX, cardY, cardW, headerH);

  // Flush antique-gold hairline at top edge
  const goldGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
  goldGrad.addColorStop(0, '#b88935');
  goldGrad.addColorStop(0.5, '#e6c373');
  goldGrad.addColorStop(1, '#b88935');
  ctx.fillStyle = goldGrad;
  ctx.fillRect(cardX, cardY, cardW, 6);

  // Institute name
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#dce8f5';
  ctx.font = `600 20px ${fontFamily}`;
  ctx.fillText(options.instituteName.toUpperCase(), width / 2, cardY + 56);

  // Event title
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${titleFontSize}px ${fontFamily}`;
  const titleStartY = cardY + 108;
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, titleStartY + idx * titleLineHeight);
  });

  // Gold-flanked event date
  const dateY = titleStartY + titleLines.length * titleLineHeight + 18;
  ctx.fillStyle = '#f6dfa4';
  ctx.font = `600 22px ${fontFamily}`;
  const dateText = options.eventDate.trim();
  const dateWidth = ctx.measureText(dateText).width;
  ctx.fillText(dateText, width / 2, dateY);

  ctx.strokeStyle = 'rgba(212, 166, 74, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - dateWidth / 2 - 58, dateY);
  ctx.lineTo(width / 2 - dateWidth / 2 - 16, dateY);
  ctx.moveTo(width / 2 + dateWidth / 2 + 16, dateY);
  ctx.lineTo(width / 2 + dateWidth / 2 + 58, dateY);
  ctx.stroke();

  ctx.restore();

  // Re-apply text alignment after ctx.restore() so all body text stays centered
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Body area
  const innerX = cardX + 44;
  const innerW = cardW - 88;
  const bannerY = cardY + headerH + 36;
  const bannerH = 74;

  // Success banner
  const isSuccess = !options.status || options.status === 'success';
  const bannerBg = isSuccess ? '#ecfdf5' : options.status === 'updated' ? '#eff6ff' : '#fffbeb';
  const bannerBorder = isSuccess ? '#15803d' : options.status === 'updated' ? '#1d4ed8' : '#b45309';
  const bannerTextColor = isSuccess ? '#14532d' : options.status === 'updated' ? '#1e3a8a' : '#78350f';
  const bannerLabel = isSuccess
    ? 'Registration Successful!'
    : options.status === 'updated'
      ? 'Registration Updated!'
      : 'Existing Registration ID';

  drawRoundedRect(ctx, innerX, bannerY, innerW, bannerH, 14);
  ctx.fillStyle = bannerBg;
  ctx.fill();
  ctx.strokeStyle = bannerBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = bannerTextColor;
  ctx.font = `700 26px ${fontFamily}`;
  ctx.fillText(bannerLabel, width / 2, bannerY + bannerH / 2 + 1);

  // Registration ID box
  const idBoxY = bannerY + bannerH + 28;
  const idBoxH = 148;
  drawRoundedRect(ctx, innerX, idBoxY, innerW, idBoxH, 18);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = 'rgba(11, 79, 138, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#4b6075';
  ctx.font = `600 20px ${fontFamily}`;
  ctx.fillText('Registration ID', width / 2, idBoxY + 46);

  ctx.fillStyle = '#0b4f8a';
  ctx.font = `800 58px ${fontFamily}`;
  ctx.fillText(options.registrationId || '', width / 2, idBoxY + 102);

  // Subtle footer line
  ctx.fillStyle = '#64748b';
  ctx.font = `500 16px ${fontFamily}`;
  ctx.fillText(
    `${options.instituteName}  ·  ${options.eventDate}`,
    width / 2,
    idBoxY + idBoxH + 34,
  );

  return canvas;
}

export async function downloadRegistrationSlipPng(options: SlipImageOptions): Promise<string> {
  const filename = buildSlipFilename(options.registrationId, options.eventName);
  const canvas = renderSlipToCanvas(options);

  const triggerDownload = (href: string, revokeAfter: boolean) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (revokeAfter) {
      window.setTimeout(() => URL.revokeObjectURL(href), 5000);
    }
  };

  if (typeof canvas.toBlob === 'function') {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (blob) {
      const url = URL.createObjectURL(blob);
      triggerDownload(url, true);
      return filename;
    }
  }

  const dataUrl = canvas.toDataURL('image/png');
  triggerDownload(dataUrl, false);
  return filename;
}
