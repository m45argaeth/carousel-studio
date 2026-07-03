"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuid } from "uuid";
import { getAllProjects, saveProject, deleteProject } from "@/lib/db";
import { TEMPLATES, createSlideFromTemplate } from "@/lib/templates";
import type { CarouselProject, TemplateType } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<CarouselProject[]>([]);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [newName, setNewName] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>("blank");

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    const all = await getAllProjects();
    setProjects(all);
  }

  async function createProject() {
    const template = TEMPLATES.find((t) => t.id === selectedTemplate)!;
    const project: CarouselProject = {
      id: uuid(),
      name: newName || "Carousel Baru",
      slides: template.slides.map((s) => createSlideFromTemplate(s)),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await saveProject(project);
    router.push(`/studio/${project.id}`);
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm("Yakin hapus project ini?")) return;
    await deleteProject(id);
    await loadProjects();
  }

  function formatDate(ts: number) {
    return new Date(ts).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--color-bg-primary)" }}>
      {/* Header */}
      <header
        className="flex items-center gap-3 px-4 py-4 sm:px-6 sm:py-5"
        style={{ borderBottom: "1px solid var(--color-border)" }}
      >
        <div
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full relative flex-shrink-0"
          style={{
            background: "radial-gradient(circle at 35% 30%, #4a3a1c, #0c0b0a 70%)",
            border: "1px solid var(--color-accent-dim)",
          }}
        >
          <div
            className="absolute rounded-full"
            style={{
              inset: "9px",
              background: "radial-gradient(circle at 40% 35%, var(--color-accent), transparent 70%)",
              opacity: 0.85,
            }}
          />
        </div>
        <div className="min-w-0">
          <h1
            className="text-xs sm:text-sm font-semibold uppercase truncate"
            style={{
              fontFamily: "var(--font-ibm-plex-mono)",
              letterSpacing: "0.14em",
              color: "var(--color-text-primary)",
            }}
          >
            Carousel Studio
          </h1>
          <p
            className="text-[10px] sm:text-xs truncate"
            style={{
              fontFamily: "var(--font-ibm-plex-mono)",
              color: "var(--color-text-secondary)",
            }}
          >
            proyektor slide · rasio 4:5 · 1080×1350px
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div className="min-w-0">
            <h2
              className="text-lg sm:text-2xl font-semibold mb-1 truncate"
              style={{ fontFamily: "var(--font-fraunces)", color: "var(--color-text-primary)" }}
            >
              Project Saya
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: "var(--color-text-secondary)" }}>
              {projects.length} project tersimpan
            </p>
          </div>
          <button
            onClick={() => setShowNewDialog(true)}
            className="px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all flex-shrink-0"
            style={{ background: "var(--color-accent)", color: "#1a1206" }}
          >
            + New
          </button>
        </div>

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <div className="text-center py-16 sm:py-20">
            <div className="text-5xl sm:text-6xl mb-4" style={{ color: "var(--color-text-muted)" }}>🎬</div>
            <h3 className="text-base sm:text-lg font-medium mb-2" style={{ color: "var(--color-text-primary)" }}>
              Belum ada project
            </h3>
            <p className="text-xs sm:text-sm mb-6" style={{ color: "var(--color-text-secondary)" }}>
              Klik &quot;+ New&quot; untuk mulai bikin
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {projects.map((p) => (
              <div
                key={p.id}
                onClick={() => router.push(`/studio/${p.id}`)}
                className="project-card p-3 sm:p-4 cursor-pointer"
              >
                {/* Mini preview */}
                <div className="flex gap-1 mb-3 overflow-hidden rounded-md" style={{ height: 72 }}>
                  {p.slides.slice(0, 4).map((s, i) => (
                    <div
                      key={i}
                      className="flex-shrink-0 rounded"
                      style={{
                        width: 48,
                        background: s.layout === 'split-left' || s.layout === 'split-right' ? s.bg : s.bg,
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "center",
                        padding: 3,
                        overflow: 'hidden',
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
                        <span
                          className="text-xs font-semibold relative z-10"
                          style={{
                            fontFamily: "var(--font-ibm-plex-mono)",
                            color: s.textColor === "light" ? "#FAFAF8" : "#14171A",
                            fontSize: 9,
                          }}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      )}
                    </div>
                  ))}
                  {p.slides.length > 4 && (
                    <div
                      className="flex-shrink-0 rounded flex items-center justify-center"
                      style={{
                        width: 48,
                        background: "var(--color-bg-elevated)",
                        border: "1px dashed var(--color-border)",
                      }}
                    >
                      <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                        +{p.slides.length - 4}
                      </span>
                    </div>
                  )}
                </div>

                <h3
                  className="text-sm font-medium mb-1 truncate"
                  style={{ color: "var(--color-text-primary)" }}
                >
                  {p.name}
                </h3>
                <div className="flex items-center justify-between">
                  <span
                    className="text-[10px] sm:text-xs"
                    style={{
                      fontFamily: "var(--font-ibm-plex-mono)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {p.slides.length} slides · {formatDate(p.updatedAt)}
                  </span>
                  <button
                    onClick={(e) => handleDelete(p.id, e)}
                    className="text-xs px-2 py-1 rounded transition-colors min-w-[32px] min-h-[32px] flex items-center justify-center"
                    style={{ color: "var(--color-text-muted)" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "var(--color-danger)")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "var(--color-text-muted)")}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* New Project Dialog */}
      {showNewDialog && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }}
          onClick={() => setShowNewDialog(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-2xl sm:rounded-xl p-5 sm:p-6 max-h-[85vh] overflow-y-auto"
            style={{
              background: "var(--color-bg-secondary)",
              border: "1px solid var(--color-border)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              className="text-lg font-semibold mb-4"
              style={{ fontFamily: "var(--font-fraunces)", color: "var(--color-text-primary)" }}
            >
              New Carousel
            </h3>

            {/* Name */}
            <div className="mb-4">
              <label className="field-label block mb-1.5">Nama Project</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="My Awesome Carousel"
                className="field-input"
                autoFocus
              />
            </div>

            {/* Template */}
            <div className="mb-6">
              <label className="field-label block mb-2">Pilih Template</label>
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTemplate(t.id)}
                    className={`template-card p-3 min-h-[60px] ${selectedTemplate === t.id ? "selected" : ""}`}
                  >
                    <div className="text-sm font-medium mb-0.5" style={{ color: "var(--color-text-primary)" }}>
                      {t.name}
                    </div>
                    <div className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                      {t.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowNewDialog(false)}
                className="flex-1 py-3 rounded-lg text-sm font-medium btn-ghost"
              >
                Batal
              </button>
              <button
                onClick={createProject}
                className="flex-1 py-3 rounded-lg text-sm font-medium"
                style={{ background: "var(--color-accent)", color: "#1a1206" }}
              >
                Buat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
