import { AnalysisResult } from '../engine/analyser';

function verdictText(result: AnalysisResult): string {
  if (result.verdict === 'high_risk') return 'HIGH RISK — LIKELY SCAM';
  if (result.verdict === 'suspicious') return 'BE CAREFUL — SUSPICIOUS';
  return 'LOOKS SAFE';
}

export function buildTextReport(result: AnalysisResult): string {
  const lines: string[] = [
    'SafeIN Analysis Report',
    '======================',
    `Verdict: ${verdictText(result)}`,
    `Risk Score: ${result.riskScore} / 100`,
    `Category: ${result.primaryCategory.label}`,
    `Input Type: ${result.inputType.toUpperCase()}`,
    `Checked Locally: ${new Date(result.timestamp).toLocaleString('en-IN')}`,
    '',
  ];

  if (result.signals.length > 0) {
    lines.push('Detected Red Flags:');
    result.signals.forEach((s, i) => {
      lines.push(`  ${i + 1}. [+${s.weight}] ${s.label}`);
      lines.push(`     ${s.explanation}`);
    });
    lines.push('');
  } else {
    lines.push('Detected Red Flags: None');
    lines.push('');
  }

  if (result.entities.urls.length > 0) {
    lines.push('Links Found (Defanged for safety):');
    result.entities.urls.forEach((u) => {
      const status = u.isTrusted ? '[Official Domain]' : u.riskNotes.length > 0 ? `[${u.riskNotes.join(', ')}]` : '[Unverified]';
      lines.push(`  - ${u.defanged} ${status}`);
    });
    lines.push('');
  }

  if (result.entities.upiIds.length > 0) {
    lines.push('UPI IDs Found (Defanged):');
    result.entities.upiIds.forEach((u) => {
      lines.push(`  - ${u.defanged}${u.riskNote ? ` [${u.riskNote}]` : ''}`);
    });
    lines.push('');
  }

  if (result.entities.phones.length > 0) {
    lines.push(`Phone Numbers: ${result.entities.phones.join(', ')}`);
  }
  if (result.entities.amounts.length > 0) {
    lines.push(`Amounts Mentioned: ${result.entities.amounts.join(', ')}`);
  }
  if (result.entities.phones.length > 0 || result.entities.amounts.length > 0) {
    lines.push('');
  }

  lines.push('What To Do Next:');
  result.recommendations.forEach((rec, i) => {
    lines.push(`  ${i + 1}. ${rec}`);
  });
  lines.push('');
  lines.push('Helpline: 1930 | cybercrime.gov.in | sancharsaathi.gov.in');
  lines.push('SafeIN — local heuristics, QR/OCR scan + optional live DNS/RDAP check.');

  return lines.join('\n');
}

export function downloadTextReport(result: AnalysisResult): void {
  const content = buildTextReport(result);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `safein-report-${result.riskScore}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) {
        lines[maxLines - 1] = lines[maxLines - 1].replace(/\.*$/, '') + '…';
        return lines;
      }
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function downloadSummaryPng(result: AnalysisResult, isDark: boolean): void {
  const canvas = document.createElement('canvas');
  const width = 1080;
  const height = 1320;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const accent =
    result.verdict === 'high_risk'
      ? '#EF4444'
      : result.verdict === 'suspicious'
      ? '#F59E0B'
      : '#10B981';

  const accentBg =
    result.verdict === 'high_risk'
      ? isDark
        ? 'rgba(239, 68, 68, 0.14)'
        : '#FEF2F2'
      : result.verdict === 'suspicious'
      ? isDark
        ? 'rgba(245, 158, 11, 0.14)'
        : '#FFFBEB'
      : isDark
      ? 'rgba(16, 185, 129, 0.14)'
      : '#ECFDF5';

  const bg = isDark ? '#020617' : '#F8FAFC';
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const border = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#475569';

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Main Card
  const pad = 56;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  ctx.fillStyle = cardBg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  roundRect(ctx, pad, pad, cardW, cardH, 28);
  ctx.fill();
  ctx.stroke();

  // Top Header
  let y = pad + 64;
  ctx.fillStyle = textPrimary;
  ctx.font = '700 36px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('SafeIN', pad + 56, y);

  ctx.fillStyle = textMuted;
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const metaText = 'Local Fraud & Link Verification';
  const metaW = ctx.measureText(metaText).width;
  ctx.fillText(metaText, pad + cardW - 56 - metaW, y);

  // Divider
  y += 32;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad + 56, y);
  ctx.lineTo(pad + cardW - 56, y);
  ctx.stroke();

  // Verdict Banner
  y += 40;
  const bannerH = 220;
  ctx.fillStyle = accentBg;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  roundRect(ctx, pad + 56, y, cardW - 112, bannerH, 20);
  ctx.fill();
  ctx.stroke();

  // Score
  ctx.fillStyle = accent;
  ctx.font = '800 96px "JetBrains Mono", monospace';
  ctx.fillText(String(result.riskScore), pad + 100, y + 128);
  ctx.fillStyle = textMuted;
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('/ 100', pad + 100 + ctx.measureText(String(result.riskScore)).width + 14, y + 124);

  // Verdict & Category
  ctx.fillStyle = accent;
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(result.verdictLabel, pad + 390, y + 92);

  ctx.fillStyle = textPrimary;
  ctx.font = '500 26px "DM Sans", system-ui, sans-serif';
  ctx.fillText(result.primaryCategory.label, pad + 390, y + 136);

  ctx.fillStyle = textMuted;
  ctx.font = '400 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText(new Date(result.timestamp).toLocaleString('en-IN'), pad + 390, y + 174);

  // Snippet box
  y += bannerH + 44;
  ctx.fillStyle = textMuted;
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Checked Message (Defanged)', pad + 56, y);

  y += 20;
  const safeSnippet = result.entities.urls.reduce(
    (acc, u) => acc.split(u.raw).join(u.defanged),
    result.input
  );
  ctx.font = '400 24px "JetBrains Mono", monospace';
  const snippetLines = wrapCanvasText(ctx, safeSnippet, cardW - 172, 4);
  const snippetBoxH = Math.max(110, snippetLines.length * 36 + 44);

  ctx.fillStyle = isDark ? '#020617' : '#F8FAFC';
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  roundRect(ctx, pad + 56, y, cardW - 112, snippetBoxH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textPrimary;
  snippetLines.forEach((line, idx) => {
    ctx.fillText(line, pad + 84, y + 48 + idx * 36);
  });

  // Top Flags
  y += snippetBoxH + 48;
  ctx.fillStyle = textMuted;
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Key Red Flags Detected', pad + 56, y);
  y += 38;

  const topSignals = result.signals.slice(0, 4);
  if (topSignals.length === 0) {
    ctx.fillStyle = '#10B981';
    ctx.font = '600 26px "DM Sans", system-ui, sans-serif';
    ctx.fillText('No scam or phishing red flags were detected.', pad + 56, y + 8);
    y += 60;
  } else {
    topSignals.forEach((sig) => {
      const sigColor = sig.severity === 'red' ? '#EF4444' : '#F59E0B';
      ctx.fillStyle = sigColor;
      ctx.font = '700 24px "JetBrains Mono", monospace';
      ctx.fillText(`+${sig.weight}`, pad + 56, y);

      ctx.fillStyle = textPrimary;
      ctx.font = '600 25px "DM Sans", system-ui, sans-serif';
      const labelLines = wrapCanvasText(ctx, sig.label, cardW - 210, 1);
      ctx.fillText(labelLines[0], pad + 132, y);
      y += 46;
    });
  }

  // What To Do Next
  y += 28;
  ctx.fillStyle = textMuted;
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('What To Do Next', pad + 56, y);
  y += 38;

  ctx.fillStyle = textPrimary;
  ctx.font = '400 24px "DM Sans", system-ui, sans-serif';
  result.recommendations.slice(0, 3).forEach((rec, i) => {
    const recLines = wrapCanvasText(ctx, `${i + 1}. ${rec}`, cardW - 112, 2);
    recLines.forEach((line) => {
      ctx.fillText(line, pad + 56, y);
      y += 34;
    });
    y += 14;
  });

  // Footer Helpline Bar
  const footY = pad + cardH - 118;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad + 56, footY);
  ctx.lineTo(pad + cardW - 56, footY);
  ctx.stroke();

  ctx.fillStyle = textPrimary;
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('India Cyber Crime Helpline: 1930  ·  cybercrime.gov.in  ·  sancharsaathi.gov.in', pad + 56, footY + 46);

  ctx.fillStyle = textMuted;
  ctx.font = '400 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Share this warning card with family on WhatsApp. Heuristic check — always verify officially.', pad + 56, footY + 82);

  const link = document.createElement('a');
  link.download = `safein-card-${result.riskScore}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
