"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { getProject, saveProject } from "@/lib/db";
import { useEditorStore } from "@/lib/store";
import { FONT_PAIRS, PRESET_COLORS, LAYOUT_OPTIONS } from "@/types";
import type { SlideLayout } from "@/types";
import { exportSlideAsPNG, exportAllSlidesAsZIP, downloadBlob } from "@/lib/export";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";

function textColorValue(mode: 'light' | 'dark') {
  return mode === 'light' ? '#FAFAF8' : '#14171A';
}

function getFontCSS(fontFamily: string): string {
  const map: Record<string, string> = {
    'Fraunces': 'var(--font-fraunces)',
    'Space Grotesk': 'var(--font-space-grotesk)',
    'Bebas Neue': 'var(--font-bebas-neue)',
  };
  return map[fontFamily] || 'var(--font-fraunces)';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function SlideRenderer({ slide, totalSlides, slideIndex, className = "" }: { slide: any; totalSlides: number; slideIndex: number; className?: string }) {
  const tc = textColorValue(slide.textColor);
  const fontCSS = getFontCSS(slide.fontFamily);
  const layout = slide.layout || 'default';

  const progressBars = (
    <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 flex gap-0.5 sm:gap-1 z-10">
      {Array.from({ length: totalSlides }, (_, i) => (
        <span key={i} className="flex-1 rounded" style={{ height: 3, background: i <= slideIndex ? "rgba(255,255,255,.92)" : "rgba(255,255,255,.32)" }} />
      ))}
    </div>
  );

  const eyebrow = slide.eyebrow ? (
    <p className="mb-2 sm:mb-2.5 uppercase" style={{ fontFamily: "var(--font-ibm-plex-mono)", fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", opacity: 0.75, color: tc }}>
      {slide.eyebrow}
    </p>
  ) : null;

  const heading = (
    <h2 style={{ fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.01em", color: tc, margin: 0 }}>
      {slide.heading}
    </h2>
  );

  const subtext = (
    <p style={{ fontFamily: "var(--font-inter)", lineHeight: 1.5, opacity: 0.9, color: tc, margin: 0 }}>
      {slide.subtext}
    </p>
  );

  const watermark = slide.watermark ? (
    <div className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 z-10 opacity-50">
      <p style={{ fontFamily: "var(--font-inter)", fontSize: 9, color: tc }}>{slide.watermark}</p>
    </div>
  ) : null;

  const splitImage = slide.splitImage ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={slide.splitImage} className="w-full h-full object-cover" alt="" />
  ) : (
    <div className="w-full h-full flex items-center justify-center" style={{ background: "linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))" }}>
      <span className="text-3xl sm:text-4xl opacity-30">📷</span>
    </div>
  );

  if (layout === 'default') {
    return (
      <div className={`${className} relative overflow-hidden flex flex-col justify-end`} style={{
        background: slide.bgImage ? undefined : slide.bg,
        backgroundImage: slide.bgImage ? `url('${slide.bgImage}')` : undefined,
        backgroundSize: "cover", backgroundPosition: "center",
        padding: "16px 14px",
        fontFamily: fontCSS,
      }}>
        {slide.bgImage && <div className="absolute inset-0" style={{ background: slide.bg, opacity: 0.55 }} />}
        {progressBars}
        <div className="relative z-10">
          {eyebrow}
          <div style={{ fontSize: 22, marginBottom: 8 }}>{heading}</div>
          <div style={{ fontFamily: "var(--font-inter)", fontSize: 11, lineHeight: 1.4 }}>{subtext}</div>
        </div>
        {watermark}
      </div>
    );
  }

  if (layout === 'split-left') {
    return (
      <div className={`${className} relative overflow-hidden flex`} style={{ background: slide.bg, fontFamily: fontCSS }}>
        {progressBars}
        <div className="w-[58%] flex flex-col justify-center z-10" style={{ padding: "14px 12px" }}>
          {eyebrow}
          <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.12, marginBottom: 6 }}>{heading}</div>
          <div style={{ fontFamily: "var(--font-inter)", fontSize: 9, lineHeight: 1.5, opacity: 0.85 }}>{subtext}</div>
        </div>
        <div className="w-[42%] z-10">{splitImage}</div>
        {watermark}
      </div>
    );
  }

  if (layout === 'split-right') {
    return (
      <div className={`${className} relative overflow-hidden flex`} style={{ background: slide.bg, fontFamily: fontCSS }}>
        {progressBars}
        <div className="w-[42%] z-10">{splitImage}</div>
        <div className="w-[58%] flex flex-col justify-center z-10" style={{ padding: "14px 12px" }}>
          {eyebrow}
          <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.12, marginBottom: 6 }}>{heading}</div>
          <div style={{ fontFamily: "var(--font-inter)", fontSize: 9, lineHeight: 1.5, opacity: 0.85 }}>{subtext}</div>
        </div>
        {watermark}
      </div>
    );
  }

  if (layout === 'centered') {
    return (
      <div className={`${className} relative overflow-hidden flex flex-col items-center justify-center text-center`} style={{
        background: slide.bgImage ? undefined : slide.bg,
        backgroundImage: slide.bgImage ? `url('${slide.bgImage}')` : undefined,
        backgroundSize: "cover", backgroundPosition: "center",
        padding: "16px 14px", fontFamily: fontCSS,
      }}>
        {slide.bgImage && <div className="absolute inset-0" style={{ background: slide.bg, opacity: 0.55 }} />}
        {progressBars}
        <div className="relative z-10 flex flex-col items-center">
          {eyebrow}
          <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.08, marginBottom: 8 }}>{heading}</div>
          <div style={{ fontFamily: "var(--font-inter)", fontSize: 10, lineHeight: 1.5, opacity: 0.85, maxWidth: "85%", margin: "0 auto" }}>{subtext}</div>
        </div>
        {watermark}
      </div>
    );
  }

  if (layout === 'overlay') {
    const hasImage = !!slide.bgImage;
    return (
      <div className={`${className} relative overflow-hidden flex flex-col justify-end`} style={{
        background: hasImage ? `url('${slide.bgImage}')` : `linear-gradient(180deg,${slide.bg} 0%,${slide.bg}dd 100%)`,
        backgroundSize: "cover", backgroundPosition: "center",
        padding: "16px 14px", fontFamily: fontCSS,
      }}>
        {hasImage && <div className="absolute inset-0 z-[1]" style={{ background: "linear-gradient(0deg,rgba(0,0,0,0.85) 0%,rgba(0,0,0,0.3) 50%,transparent 100%)" }} />}
        {progressBars}
        <div className="relative z-10">
          {eyebrow}
          <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1, marginBottom: 6, color: "#FFFFFF" }}>{heading}</div>
          <div style={{ fontFamily: "var(--font-inter)", fontSize: 10, lineHeight: 1.45, opacity: 0.9, color: "#FFFFFF" }}>{subtext}</div>
        </div>
        {watermark}
      </div>
    );
  }

  return null;
}

export default function StudioPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    project, setProject, activeSlideIndex, setActiveSlide,
    updateSlide, addSlide, duplicateSlide, deleteSlide, reorderSlides,
    isPreviewOpen, setIsPreviewOpen,
    isCaptionOpen, setIsCaptionOpen,
    isSaving, setIsSaving,
  } = useEditorStore();

  const [captionText, setCaptionText] = useState("");
  const [previewIndex, setPreviewIndex] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await getProject(projectId);
      if (p) setProject(p);
      else router.push("/");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  useEffect(() => {
    if (!project) return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      setIsSaving(true);
      await saveProject(project);
      setIsSaving(false);
    }, 1000);
    return () => { if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  const slide = project?.slides[activeSlideIndex];

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.target as HTMLElement).tagName === "INPUT" || (e.target as HTMLElement).tagName === "TEXTAREA") return;
      if (e.key === "ArrowLeft" && activeSlideIndex > 0) setActiveSlide(activeSlideIndex - 1);
      if (e.key === "ArrowRight" && project && activeSlideIndex < project.slides.length - 1) setActiveSlide(activeSlideIndex + 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlideIndex, project]);

  const onDragEnd = useCallback((result: DropResult) => {
    if (!result.destination) return;
    reorderSlides(result.source.index, result.destination.index);
  }, [reorderSlides]);

  async function handleExportSingle() {
    if (!project || !slide) return;
    const blob = await exportSlideAsPNG(slide, project.slides.length, activeSlideIndex);
    downloadBlob(blob, `carousel-slide-${activeSlideIndex + 1}.png`);
  }

  async function handleExportAll() {
    if (!project) return;
    const blob = await exportAllSlidesAsZIP(project.slides);
    downloadBlob(blob, `${project.name}.zip`);
  }

  function generateCaption() {
    if (!project) return;
    const headings = project.slides.map((s) => s.heading).filter(Boolean);
    const caption = `📌 ${project.name}\n\n${headings.map((h, i) => `${i + 1}. ${h}`).join("\n")}\n\nSave post ini biar ga lupa! 📌\n\n#carousel #contentcreator #tips`;
    setCaptionText(caption);
  }

  if (!project || !slide) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-bg-primary)" }}>
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 rounded-full mx-auto mb-4" style={{ borderColor: "var(--color-border)", borderTopColor: "var(--color-accent)" }} />
          <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>Loading project...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--color-bg-primary)" }}>
      {/* Header */}
      <header className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3" style={{ borderBottom: "1px solid var(--color-border)" }}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button onClick={() => router.push("/")} className="nav-lever w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0">←</button>
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-semibold truncate" style={{ fontFamily: "var(--font-ibm-plex-mono)", letterSpacing: "0.1em", textTransform: "uppercase" }}>{project.name}</h1>
            <p className="text-[10px] sm:text-xs" style={{ fontFamily: "var(--font-ibm-plex-mono)", color: "var(--color-text-muted)" }}>
              {project.slides.length} · {isSaving ? "Saving..." : "Saved"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          {/* Mobile: sidebar toggle */}
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden px-2.5 py-1.5 rounded-lg text-xs font-medium btn-ghost" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>✏️</button>
          <button onClick={() => { setPreviewIndex(activeSlideIndex); setIsPreviewOpen(true); }} className="px-2.5 py-1.5 rounded-lg text-xs font-medium btn-ghost hidden sm:flex" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>Preview</button>
          <button onClick={() => { generateCaption(); setIsCaptionOpen(true); }} className="px-2.5 py-1.5 rounded-lg text-xs font-medium btn-ghost hidden sm:flex" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>Caption</button>
          <button onClick={handleExportAll} className="btn-export px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>ZIP</button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile sidebar overlay backdrop */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden" style={{ background: "rgba(0,0,0,0.6)" }} onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-50 w-80 flex-shrink-0 overflow-y-auto transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
          style={{ borderRight: "1px solid var(--color-border)", background: "var(--color-bg-secondary)", top: 0, paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          {/* Mobile close button */}
          <div className="flex items-center justify-between p-4 pb-2 lg:hidden" style={{ borderBottom: "1px solid var(--color-border)" }}>
            <span className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>Editor</span>
            <button onClick={() => setSidebarOpen(false)} className="w-8 h-8 rounded-lg flex items-center justify-center btn-ghost">✕</button>
          </div>

          <div className="p-4 sm:p-5">
            {/* Filmstrip */}
            <p className="label-mono mb-2">Reel</p>
            <div className="filmstrip-bg rounded-md p-2 mb-4" style={{ background: "var(--color-bg-surface)" }}>
              <div className="sprocket-top" />
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="filmstrip" direction="horizontal">
                  {(provided) => (
                    <div ref={provided.innerRef} {...provided.droppableProps} className="flex gap-1 overflow-x-auto py-1.5 px-0.5">
                      {project.slides.map((s, i) => (
                        <Draggable key={s.id} draggableId={s.id} index={i}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => { setActiveSlide(i); setSidebarOpen(false); }}
                              className={`flex-shrink-0 w-[46px] aspect-[4/5] rounded cursor-pointer flex items-end justify-center p-0.5 relative transition-all ${i === activeSlideIndex ? "frame-active" : ""} ${snapshot.isDragging ? "drag-overlay" : ""}`}
                              style={{
                                border: i === activeSlideIndex ? undefined : "2px solid #000",
                                overflow: 'hidden',
                                ...provided.draggableProps.style,
                              }}
                            >
                              {s.layout === 'split-left' && (
                                <div className="flex w-full h-full">
                                  <div className="w-[60%] h-full" style={{ background: s.bg }} />
                                  <div className="w-[40%] h-full" style={{ background: s.splitImage ? `url('${s.splitImage}')` : 'rgba(255,255,255,0.1)', backgroundSize: 'cover' }} />
                                </div>
                              )}
                              {s.layout === 'split-right' && (
                                <div className="flex w-full h-full">
                                  <div className="w-[40%] h-full" style={{ background: s.splitImage ? `url('${s.splitImage}')` : 'rgba(255,255,255,0.1)', backgroundSize: 'cover' }} />
                                  <div className="w-[60%] h-full" style={{ background: s.bg }} />
                                </div>
                              )}
                              {(!s.layout || s.layout === 'default' || s.layout === 'centered' || s.layout === 'overlay') && (
                                <div className="w-full h-full" style={{ background: s.bg }} />
                              )}
                              <span className="absolute bottom-0.5 left-0 right-0 text-center text-[8px] font-semibold" style={{ fontFamily: "var(--font-ibm-plex-mono)", color: textColorValue(s.textColor) }}>
                                {String(i + 1).padStart(2, "0")}
                              </span>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
              <button onClick={() => addSlide()} className="flex-shrink-0 w-[46px] aspect-[4/5] rounded flex items-center justify-center text-base" style={{ border: "1.5px dashed var(--color-border)", color: "var(--color-text-muted)" }}>+</button>
              <div className="sprocket-bottom" />
            </div>

            {/* Editor Fields */}
            <div className="space-y-3 sm:space-y-4">
              {/* Layout Picker */}
              <div>
                <label className="field-label block mb-1.5">Layout</label>
                <div className="grid grid-cols-5 gap-1">
                  {LAYOUT_OPTIONS.map((lo) => (
                    <button
                      key={lo.id}
                      onClick={() => updateSlide(activeSlideIndex, { layout: lo.id as SlideLayout })}
                      className={`py-1.5 px-1 rounded-lg text-xs font-medium transition-all text-center ${slide.layout === lo.id ? "toggle-active" : ""}`}
                      style={slide.layout !== lo.id ? { border: "1px solid var(--color-border)", background: "var(--color-bg-elevated)", color: "var(--color-text-primary)" } : {}}
                    >
                      <span className="block text-sm mb-0">{lo.icon}</span>
                      <span className="block leading-tight" style={{ fontSize: 8 }}>{lo.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Eyebrow */}
              <div>
                <label className="field-label block mb-1">Label</label>
                <input type="text" value={slide.eyebrow} onChange={(e) => updateSlide(activeSlideIndex, { eyebrow: e.target.value })} placeholder='TIPS 1/4' className="field-input" />
              </div>

              {/* Heading */}
              <div>
                <label className="field-label block mb-1">Judul</label>
                <textarea value={slide.heading} onChange={(e) => updateSlide(activeSlideIndex, { heading: e.target.value })} className="field-input min-h-[60px] resize-y" />
              </div>

              {/* Subtext */}
              <div>
                <label className="field-label block mb-1">Subtext</label>
                <textarea value={slide.subtext} onChange={(e) => updateSlide(activeSlideIndex, { subtext: e.target.value })} className="field-input min-h-[48px] resize-y" />
              </div>

              {/* Font */}
              <div>
                <label className="field-label block mb-1">Font</label>
                <div className="flex gap-1.5">
                  {FONT_PAIRS.map((fp) => (
                    <button key={fp.id} onClick={() => updateSlide(activeSlideIndex, { fontFamily: fp.heading })} className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${slide.fontFamily === fp.heading ? "toggle-active" : ""}`} style={slide.fontFamily !== fp.heading ? { border: "1px solid var(--color-border)", background: "var(--color-bg-elevated)", color: "var(--color-text-primary)" } : {}}>
                      {fp.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div>
                <label className="field-label block mb-1">Warna</label>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {PRESET_COLORS.map((c) => (
                    <button key={c} onClick={() => updateSlide(activeSlideIndex, { bg: c })} className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full ${slide.bg === c ? "swatch-active" : ""}`} style={{ background: c, border: "2px solid #000" }} />
                  ))}
                  <label className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs relative overflow-hidden" style={{ background: "conic-gradient(from 0deg,#FF3D77,#F5B700,#3457D5,#241E33,#FF3D77)", color: "#fff" }}>
                    +<input type="color" value={slide.bg} onChange={(e) => updateSlide(activeSlideIndex, { bg: e.target.value })} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </label>
                </div>
              </div>

              {/* Text color */}
              <div>
                <label className="field-label block mb-1">Teks</label>
                <div className="flex gap-1.5">
                  <button onClick={() => updateSlide(activeSlideIndex, { textColor: "light" })} className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${slide.textColor === "light" ? "toggle-active" : ""}`} style={slide.textColor !== "light" ? { border: "1px solid var(--color-border)", background: "var(--color-bg-elevated)", color: "var(--color-text-primary)" } : {}}>Terang</button>
                  <button onClick={() => updateSlide(activeSlideIndex, { textColor: "dark" })} className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${slide.textColor === "dark" ? "toggle-active" : ""}`} style={slide.textColor !== "dark" ? { border: "1px solid var(--color-border)", background: "var(--color-bg-elevated)", color: "var(--color-text-primary)" } : {}}>Gelap</button>
                </div>
              </div>

              {/* BG Image */}
              <div>
                <label className="field-label block mb-1">BG Image</label>
                <label className="block py-2 rounded-lg text-xs font-medium text-center cursor-pointer btn-ghost">
                  Upload
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => updateSlide(activeSlideIndex, { bgImage: reader.result as string }); reader.readAsDataURL(file); }} />
                </label>
                {slide.bgImage && <button onClick={() => updateSlide(activeSlideIndex, { bgImage: undefined })} className="w-full mt-1 py-1.5 rounded-lg text-xs btn-ghost">Hapus BG</button>}
              </div>

              {/* Split Image */}
              {(slide.layout === 'split-left' || slide.layout === 'split-right') && (
                <div>
                  <label className="field-label block mb-1">Split Image</label>
                  <label className="block py-2 rounded-lg text-xs font-medium text-center cursor-pointer btn-ghost">
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => updateSlide(activeSlideIndex, { splitImage: reader.result as string }); reader.readAsDataURL(file); }} />
                  </label>
                  {slide.splitImage && <button onClick={() => updateSlide(activeSlideIndex, { splitImage: undefined })} className="w-full mt-1 py-1.5 rounded-lg text-xs btn-ghost">Hapus Split</button>}
                </div>
              )}

              {/* Watermark */}
              <div>
                <label className="field-label block mb-1">Watermark</label>
                <input type="text" value={slide.watermark || ""} onChange={(e) => updateSlide(activeSlideIndex, { watermark: e.target.value || undefined })} placeholder="@username" className="field-input" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-4">
              <button onClick={() => duplicateSlide(activeSlideIndex)} className="flex-1 py-2.5 rounded-lg text-xs font-medium btn-ghost" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>Duplikat</button>
              <button onClick={() => deleteSlide(activeSlideIndex)} disabled={project.slides.length <= 1} className="flex-1 py-2.5 rounded-lg text-xs font-medium btn-ghost disabled:opacity-30" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>Hapus</button>
            </div>

            {/* Mobile-only quick actions */}
            <div className="flex gap-2 mt-3 lg:hidden">
              <button onClick={() => { setPreviewIndex(activeSlideIndex); setIsPreviewOpen(true); }} className="flex-1 py-2.5 rounded-lg text-xs font-medium btn-ghost" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>👁 Preview</button>
              <button onClick={() => { generateCaption(); setIsCaptionOpen(true); }} className="flex-1 py-2.5 rounded-lg text-xs font-medium btn-ghost" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>💬 Caption</button>
            </div>
          </div>
        </aside>

        {/* Stage */}
        <section className="flex-1 flex flex-col items-center justify-center relative overflow-hidden stage-gradient min-h-[calc(100vh-52px)]">
          <svg className="grain-overlay" width="100%" height="100%">
            <filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" /></filter>
            <rect width="100%" height="100%" filter="url(#noiseFilter)" />
          </svg>

          {/* Phone */}
          <div className="flex items-center gap-2 sm:gap-4 z-10 px-2">
            <button onClick={() => setActiveSlide(Math.max(0, activeSlideIndex - 1))} disabled={activeSlideIndex === 0} className="nav-lever w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-base sm:text-lg flex-shrink-0">‹</button>
            <div className="phone-frame rounded-[18px] sm:rounded-[22px] bg-black p-2 sm:p-2.5 phone-glow" style={{ width: "min(65vw, 300px)", aspectRatio: "4/5" }}>
              <div key={activeSlideIndex} className="slide-animate w-full h-full rounded-[12px] sm:rounded-[14px]">
                <SlideRenderer slide={slide} totalSlides={project.slides.length} slideIndex={activeSlideIndex} className="w-full h-full rounded-[12px] sm:rounded-[14px]" />
              </div>
            </div>
            <button onClick={() => setActiveSlide(Math.min(project.slides.length - 1, activeSlideIndex + 1))} disabled={activeSlideIndex === project.slides.length - 1} className="nav-lever w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-base sm:text-lg flex-shrink-0">›</button>
          </div>

          {/* Progress dots */}
          <div className="flex gap-1 sm:gap-1.5 z-10 mt-3 sm:mt-5">
            {project.slides.map((_, i) => (
              <button key={i} onClick={() => setActiveSlide(i)} className="rounded" style={{ width: 7, height: 4, background: i === activeSlideIndex ? "var(--color-accent)" : "var(--color-border)", boxShadow: i === activeSlideIndex ? "0 0 6px rgba(242,169,60,.7)" : "none" }} />
            ))}
          </div>

          {/* Counter */}
          <p className="z-10 mt-2 sm:mt-3" style={{ fontFamily: "var(--font-ibm-plex-mono)", fontSize: 11, letterSpacing: "0.08em", color: "var(--color-text-secondary)", fontVariantNumeric: "tabular-nums" }}>
            <span style={{ color: "var(--color-accent)", fontWeight: 600 }}>{String(activeSlideIndex + 1).padStart(2, "0")}</span> / {String(project.slides.length).padStart(2, "0")}
          </p>

          {/* Export button */}
          <button onClick={handleExportSingle} className="btn-export mt-3 sm:mt-4 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs font-semibold z-10" style={{ fontFamily: "var(--font-ibm-plex-mono)", letterSpacing: "0.06em" }}>
            ⏏ Export PNG
          </button>
        </section>
      </div>

      {/* Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.95)" }} onClick={() => setIsPreviewOpen(false)}>
          <div className="relative w-full h-full flex flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setIsPreviewOpen(false)} className="absolute top-4 right-4 text-white/60 hover:text-white text-2xl z-10 w-10 h-10 flex items-center justify-center">✕</button>
            <button onClick={() => setPreviewIndex(Math.max(0, previewIndex - 1))} disabled={previewIndex === 0} className="absolute left-2 sm:left-4 text-white/40 hover:text-white text-3xl sm:text-4xl disabled:opacity-20 z-10 w-10 h-10 flex items-center justify-center">‹</button>
            <div className="rounded-[18px] sm:rounded-[22px] overflow-hidden mx-12" style={{ width: "min(80vw, 380px)", aspectRatio: "4/5" }}>
              <SlideRenderer slide={project.slides[previewIndex]} totalSlides={project.slides.length} slideIndex={previewIndex} className="w-full h-full" />
            </div>
            <button onClick={() => setPreviewIndex(Math.min(project.slides.length - 1, previewIndex + 1))} disabled={previewIndex === project.slides.length - 1} className="absolute right-2 sm:right-4 text-white/40 hover:text-white text-3xl sm:text-4xl disabled:opacity-20 z-10 w-10 h-10 flex items-center justify-center">›</button>
            <p className="mt-3 text-white/40 text-xs" style={{ fontFamily: "var(--font-ibm-plex-mono)" }}>{previewIndex + 1} / {project.slides.length}</p>
          </div>
        </div>
      )}

      {/* Caption Modal - bottom sheet on mobile */}
      {isCaptionOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }} onClick={() => setIsCaptionOpen(false)}>
          <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-xl p-5 sm:p-6 max-h-[80vh] overflow-y-auto" style={{ background: "var(--color-bg-secondary)", border: "1px solid var(--color-border)" }} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base sm:text-lg font-semibold mb-3" style={{ fontFamily: "var(--font-fraunces)", color: "var(--color-text-primary)" }}>Caption Generator</h3>
            <textarea value={captionText} onChange={(e) => setCaptionText(e.target.value)} className="field-input min-h-[150px] sm:min-h-[200px] resize-y mb-4 text-sm" placeholder="Caption akan otomatis generate..." />
            <div className="flex gap-3">
              <button onClick={() => setIsCaptionOpen(false)} className="flex-1 py-3 rounded-lg text-sm font-medium btn-ghost">Tutup</button>
              <button onClick={() => { navigator.clipboard.writeText(captionText); }} className="flex-1 py-3 rounded-lg text-sm font-medium" style={{ background: "var(--color-accent)", color: "#1a1206" }}>Copy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
