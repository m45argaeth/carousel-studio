import JSZip from 'jszip';
import type { Slide } from '@/types';

function textColorValue(mode: 'light' | 'dark'): string {
  return mode === 'light' ? '#FAFAF8' : '#14171A';
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getFontVar(fontFamily: string): string {
  const map: Record<string, string> = {
    'Fraunces': "'Fraunces', serif",
    'Space Grotesk': "'Space Grotesk', sans-serif",
    'Bebas Neue': "'Bebas Neue', sans-serif",
  };
  return map[fontFamily] || "'Fraunces', serif";
}

function renderSlideContent(slide: Slide, totalSlides: number, slideIndex: number): string {
  const tc = textColorValue(slide.textColor);
  const fontStack = getFontVar(slide.fontFamily);

  const progressBars = Array.from({ length: totalSlides }, (_, i) =>
    `<span style="flex:1;height:8px;border-radius:4px;background:${i <= slideIndex ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.35)'};"></span>`
  ).join('');

  const eyebrowHTML = slide.eyebrow
    ? `<p style="font-family:'IBM Plex Mono',monospace;font-size:24px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;opacity:.75;color:${tc};margin:0 0 26px;">${escapeHtml(slide.eyebrow)}</p>`
    : '';

  const headingHTML = `<h2 style="font-size:76px;font-weight:700;line-height:1.15;margin:0 0 26px;letter-spacing:-0.01em;color:${tc};">${escapeHtml(slide.heading)}</h2>`;
  const subtextHTML = `<p style="font-family:'Inter',sans-serif;font-size:34px;line-height:1.45;margin:0;opacity:.9;max-width:92%;color:${tc};">${escapeHtml(slide.subtext)}</p>`;

  const watermarkHTML = slide.watermark
    ? `<div style="position:absolute;bottom:30px;right:30px;z-index:2;opacity:0.5;"><p style="font-family:'Inter',sans-serif;font-size:16px;color:${tc};">${escapeHtml(slide.watermark)}</p></div>`
    : '';

  const progressHTML = `<div style="position:absolute;top:44px;left:44px;right:44px;display:flex;gap:14px;z-index:2;">${progressBars}</div>`;

  const bgStyle = slide.bgImage
    ? `background-image:url('${slide.bgImage}');background-size:cover;background-position:center;`
    : `background:${slide.bg};`;

  const overlay = slide.bgImage
    ? `<div style="position:absolute;inset:0;background:${slide.bg};opacity:0.6;z-index:1;"></div>`
    : '';

  const layout = slide.layout || 'default';

  // Split image for split layouts
  const splitImgHTML = slide.splitImage
    ? `<img src="${slide.splitImage}" style="width:100%;height:100%;object-fit:cover;" />`
    : `<div style="width:100%;height:100%;background:linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02));display:flex;align-items:center;justify-content:center;"><span style="font-size:80px;opacity:0.3;">📷</span></div>`;

  if (layout === 'split-left') {
    // 60% text left, 40% image right
    return `
      <div style="width:1080px;height:1350px;background:${slide.bg};display:flex;position:relative;overflow:hidden;font-family:${fontStack};">
        ${progressHTML}
        <div style="width:60%;padding:100px 60px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:1;">
          ${eyebrowHTML}
          <h2 style="font-size:64px;font-weight:700;line-height:1.12;margin:0 0 24px;letter-spacing:-0.01em;color:${tc};">${escapeHtml(slide.heading)}</h2>
          <p style="font-family:'Inter',sans-serif;font-size:28px;line-height:1.5;margin:0;opacity:.85;color:${tc};">${escapeHtml(slide.subtext)}</p>
        </div>
        <div style="width:40%;position:relative;z-index:1;">
          ${splitImgHTML}
        </div>
        ${watermarkHTML}
      </div>
    `;
  }

  if (layout === 'split-right') {
    // 40% image left, 60% text right
    return `
      <div style="width:1080px;height:1350px;background:${slide.bg};display:flex;position:relative;overflow:hidden;font-family:${fontStack};">
        ${progressHTML}
        <div style="width:40%;position:relative;z-index:1;">
          ${splitImgHTML}
        </div>
        <div style="width:60%;padding:100px 60px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:1;">
          ${eyebrowHTML}
          <h2 style="font-size:64px;font-weight:700;line-height:1.12;margin:0 0 24px;letter-spacing:-0.01em;color:${tc};">${escapeHtml(slide.heading)}</h2>
          <p style="font-family:'Inter',sans-serif;font-size:28px;line-height:1.5;margin:0;opacity:.85;color:${tc};">${escapeHtml(slide.subtext)}</p>
        </div>
        ${watermarkHTML}
      </div>
    `;
  }

  if (layout === 'centered') {
    // Centered text, big typography
    return `
      <div style="width:1080px;height:1350px;${bgStyle}display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden;padding:100px 90px;text-align:center;font-family:${fontStack};">
        ${overlay}
        ${progressHTML}
        <div style="position:relative;z-index:2;">
          ${eyebrowHTML.replace('margin:0 0 26px', 'margin:0 0 32px')}
          <h2 style="font-size:84px;font-weight:700;line-height:1.08;margin:0 0 32px;letter-spacing:-0.02em;color:${tc};">${escapeHtml(slide.heading)}</h2>
          <p style="font-family:'Inter',sans-serif;font-size:30px;line-height:1.5;margin:0;opacity:.85;max-width:80%;margin:0 auto;color:${tc};">${escapeHtml(slide.subtext)}</p>
        </div>
        ${watermarkHTML}
      </div>
    `;
  }

  if (layout === 'overlay') {
    // Full image background with text overlay at bottom
    const hasImage = !!slide.bgImage;
    const imgBg = hasImage
      ? `background-image:url('${slide.bgImage}');background-size:cover;background-position:center;`
      : `background:linear-gradient(180deg,${slide.bg} 0%,${slide.bg}dd 100%);`;
    return `
      <div style="width:1080px;height:1350px;${imgBg}display:flex;flex-direction:column;justify-content:flex-end;position:relative;overflow:hidden;font-family:${fontStack};">
        ${hasImage ? `<div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,0.85) 0%,rgba(0,0,0,0.3) 50%,transparent 100%);z-index:1;"></div>` : ''}
        ${progressHTML}
        <div style="padding:100px 90px;position:relative;z-index:2;">
          ${eyebrowHTML}
          <h2 style="font-size:80px;font-weight:700;line-height:1.1;margin:0 0 28px;letter-spacing:-0.01em;color:#FFFFFF;">${escapeHtml(slide.heading)}</h2>
          <p style="font-family:'Inter',sans-serif;font-size:32px;line-height:1.45;margin:0;opacity:.9;max-width:90%;color:#FFFFFF;">${escapeHtml(slide.subtext)}</p>
        </div>
        ${watermarkHTML}
      </div>
    `;
  }

  // Default layout (bottom-aligned)
  return `
    <div style="width:1080px;height:1350px;${bgStyle}display:flex;flex-direction:column;justify-content:flex-end;padding:100px 90px;font-family:${fontStack};box-sizing:border-box;position:relative;overflow:hidden;">
      ${overlay}
      ${progressHTML}
      <div style="position:relative;z-index:2;">
        ${eyebrowHTML}
        ${headingHTML}
        ${subtextHTML}
      </div>
      ${watermarkHTML}
    </div>
  `;
}

export async function exportSlideAsPNG(
  slide: Slide,
  totalSlides: number,
  slideIndex: number,
): Promise<Blob> {
  const html = renderSlideContent(slide, totalSlides, slideIndex);
  
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;top:-99999px;left:-99999px;width:1080px;height:1350px;';
  container.innerHTML = html;
  document.body.appendChild(container);

  const html2canvas = (await import('html2canvas')).default;
  
  try {
    const canvas = await html2canvas(container.firstElementChild as HTMLElement, {
      width: 1080,
      height: 1350,
      useCORS: true,
      allowTaint: true,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png');
    });
  } finally {
    document.body.removeChild(container);
  }
}

export async function exportAllSlidesAsZIP(
  slides: Slide[],
): Promise<Blob> {
  const zip = new JSZip();
  
  for (let i = 0; i < slides.length; i++) {
    const blob = await exportSlideAsPNG(slides[i], slides.length, i);
    const filename = `slide-${String(i + 1).padStart(2, '0')}.png`;
    zip.file(filename, blob);
  }
  
  return zip.generateAsync({ type: 'blob' });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
