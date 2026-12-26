export interface SlipCandidateDetails {
  candidateName?: string;
  fatherName?: string;
  qualificationLabel?: string;
  streamLabel?: string;
  otherDetails?: string;
  experienceLabel?: string;
}

export interface SlipDetailRow {
  label: string;
  value: string;
}

export interface SlipImageOptions {
  instituteName: string;
  eventName: string;
  eventDate: string;
  registrationId: string;
  status?: 'success' | 'updated' | 'locked' | 'closed' | 'error';
  details?: SlipCandidateDetails;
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

export function formatSlipQualification(details: SlipCandidateDetails): string {
  const qual = String(details.qualificationLabel || '').trim();
  const stream = String(details.streamLabel || '').trim();
  const other = String(details.otherDetails || '').trim();
  if (!qual && !stream) return '';
  if (!stream) return qual;
  const streamPart = stream === 'Other' && other ? `Other (${other})` : stream;
  return qual ? `${qual} — ${streamPart}` : streamPart;
}

export function buildSlipDetailRows(details?: SlipCandidateDetails): SlipDetailRow[] {
  if (!details) return [];
  const rows: SlipDetailRow[] = [];
  const candidateName = String(details.candidateName || '').trim();
  const fatherName = String(details.fatherName || '').trim();
  const qualification = formatSlipQualification(details);
  const experience = String(details.experienceLabel || '').trim();

  if (candidateName) rows.push({ label: 'Candidate Name', value: candidateName });
  if (fatherName) rows.push({ label: "Father's Name", value: fatherName });
  if (qualification) rows.push({ label: 'Qualification', value: qualification });
  if (experience) rows.push({ label: 'Experience', value: experience });
  return rows;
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
  const innerX = cardX + 44;
  const innerW = cardW - 88;
  const fontFamily = '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Arial, sans-serif';
  const isLong = options.eventName.trim().length > 26;
  const titleFontSize = isLong ? 38 : 50;
  const detailRows = buildSlipDetailRows(options.details);

  const labelColW = 210;
  const valueColW = innerW - labelColW - 64;
  const detailLineH = 28;
  const detailHeaderH = 48;

  // Measure wrapped text before sizing the final canvas
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  let titleLines = [options.eventName.trim() || 'Registration'];
  const measuredDetails = detailRows.map((row) => ({
    label: row.label,
    lines: [row.value],
    rowH: 52,
  }));

  if (measureCtx) {
    measureCtx.font = `800 ${titleFontSize}px ${fontFamily}`;
    titleLines = wrapTextLines(measureCtx, options.eventName, cardW - 96);

    measureCtx.font = `700 20px ${fontFamily}`;
    for (let i = 0; i < measuredDetails.length; i++) {
      const wrapped = wrapTextLines(measureCtx, detailRows[i].value, valueColW);
      const lines = wrapped.length > 0 ? wrapped : [''];
      measuredDetails[i].lines = lines;
      measuredDetails[i].rowH = Math.max(54, lines.length * detailLineH + 26);
    }
  }

  const titleLineHeight = isLong ? 46 : 58;
  const headerH = 178 + titleLines.length * titleLineHeight;
  const detailsTotalH =
    measuredDetails.length > 0
      ? detailHeaderH + measuredDetails.reduce((sum, r) => sum + r.rowH, 0) + 24
      : 0;
  const bodyContentH = 36 + 74 + 24 + 140 + detailsTotalH + 56;
  const height = 56 + headerH + bodyContentH + 56;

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

  // Re-apply centered text alignment after ctx.restore()
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Success banner
  const bannerY = cardY + headerH + 36;
  const bannerH = 74;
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
  const idBoxY = bannerY + bannerH + 24;
  const idBoxH = 140;
  drawRoundedRect(ctx, innerX, idBoxY, innerW, idBoxH, 18);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = 'rgba(11, 79, 138, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#4b6075';
  ctx.font = `600 19px ${fontFamily}`;
  ctx.fillText('Registration ID', width / 2, idBoxY + 42);

  ctx.fillStyle = '#0b4f8a';
  ctx.font = `800 56px ${fontFamily}`;
  ctx.fillText(options.registrationId || '', width / 2, idBoxY + 96);

  // Candidate Details section (sourced purely from client form payload — zero extra server load)
  let footerAnchorY = idBoxY + idBoxH;
  if (measuredDetails.length > 0) {
    const detailsY = idBoxY + idBoxH + 24;
    const detailsH = detailHeaderH + measuredDetails.reduce((sum, r) => sum + r.rowH, 0);

    drawRoundedRect(ctx, innerX, detailsY, innerW, detailsH, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Subtle header bar inside details card
    ctx.save();
    drawRoundedRect(ctx, innerX, detailsY, innerW, detailsH, 16);
    ctx.clip();
    ctx.fillStyle = '#eef4fa';
    ctx.fillRect(innerX, detailsY, innerW, detailHeaderH);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#0b4f8a';
    ctx.font = `700 17px ${fontFamily}`;
    ctx.fillText('CANDIDATE DETAILS', innerX + 24, detailsY + detailHeaderH / 2 + 1);

    let rowY = detailsY + detailHeaderH;
    for (let i = 0; i < measuredDetails.length; i++) {
      const row = measuredDetails[i];
      if (i > 0) {
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(innerX + 24, rowY);
        ctx.lineTo(innerX + innerW - 24, rowY);
        ctx.stroke();
      }

      const firstLineCenterY = rowY + (row.rowH - (row.lines.length - 1) * detailLineH) / 2;
      ctx.fillStyle = '#4b6075';
      ctx.font = `600 18.5px ${fontFamily}`;
      ctx.fillText(row.label, innerX + 24, firstLineCenterY);

      ctx.fillStyle = '#102438';
      ctx.font = `700 20px ${fontFamily}`;
      row.lines.forEach((line, lineIdx) => {
        ctx.fillText(line, innerX + 24 + labelColW + 16, firstLineCenterY + lineIdx * detailLineH);
      });

      rowY += row.rowH;
    }

    footerAnchorY = detailsY + detailsH;
  }

  // Subtle footer line
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#64748b';
  ctx.font = `500 16px ${fontFamily}`;
  ctx.fillText(`${options.instituteName}  ·  ${options.eventDate}`, width / 2, footerAnchorY + 34);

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
