import { create } from 'zustand';
import type { Slide, CarouselProject, BrandPreset } from '@/types';

interface EditorState {
  // Current project
  project: CarouselProject | null;
  activeSlideIndex: number;
  
  // Brand presets
  brandPresets: BrandPreset[];
  
  // UI state
  isPreviewOpen: boolean;
  isCaptionOpen: boolean;
  isSaving: boolean;
  
  // Actions
  setProject: (project: CarouselProject) => void;
  setActiveSlide: (index: number) => void;
  updateSlide: (index: number, updates: Partial<Slide>) => void;
  addSlide: (afterIndex?: number) => void;
  duplicateSlide: (index: number) => void;
  deleteSlide: (index: number) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  setBrandPresets: (presets: BrandPreset[]) => void;
  setIsPreviewOpen: (open: boolean) => void;
  setIsCaptionOpen: (open: boolean) => void;
  setIsSaving: (saving: boolean) => void;
}

function makeId(): string {
  return Math.random().toString(36).substring(2, 10);
}

const defaultSlide: Slide = {
  id: '',
  bg: '#241E33',
  textColor: 'light',
  eyebrow: '',
  heading: 'Judul carousel lo',
  subtext: 'Geser ke kanan →',
  fontFamily: 'Fraunces',
  layout: 'default',
};

export const useEditorStore = create<EditorState>((set, get) => ({
  project: null,
  activeSlideIndex: 0,
  brandPresets: [],
  isPreviewOpen: false,
  isCaptionOpen: false,
  isSaving: false,

  setProject: (project) => set({ project, activeSlideIndex: 0 }),
  
  setActiveSlide: (index) => set({ activeSlideIndex: index }),
  
  updateSlide: (index, updates) => {
    const { project } = get();
    if (!project) return;
    const slides = [...project.slides];
    slides[index] = { ...slides[index], ...updates };
    set({ project: { ...project, slides, updatedAt: Date.now() } });
  },
  
  addSlide: (afterIndex) => {
    const { project, activeSlideIndex } = get();
    if (!project) return;
    const newSlide: Slide = { ...defaultSlide, id: makeId() };
    const insertAt = afterIndex !== undefined ? afterIndex + 1 : activeSlideIndex + 1;
    const slides = [...project.slides];
    slides.splice(insertAt, 0, newSlide);
    set({ 
      project: { ...project, slides, updatedAt: Date.now() },
      activeSlideIndex: insertAt,
    });
  },
  
  duplicateSlide: (index) => {
    const { project } = get();
    if (!project) return;
    const original = project.slides[index];
    const copy: Slide = { ...original, id: makeId() };
    const slides = [...project.slides];
    slides.splice(index + 1, 0, copy);
    set({ 
      project: { ...project, slides, updatedAt: Date.now() },
      activeSlideIndex: index + 1,
    });
  },
  
  deleteSlide: (index) => {
    const { project, activeSlideIndex } = get();
    if (!project || project.slides.length <= 1) return;
    const slides = project.slides.filter((_, i) => i !== index);
    const newIndex = Math.min(activeSlideIndex, slides.length - 1);
    set({ 
      project: { ...project, slides, updatedAt: Date.now() },
      activeSlideIndex: newIndex,
    });
  },
  
  reorderSlides: (fromIndex, toIndex) => {
    const { project } = get();
    if (!project) return;
    const slides = [...project.slides];
    const [moved] = slides.splice(fromIndex, 1);
    slides.splice(toIndex, 0, moved);
    set({ project: { ...project, slides, updatedAt: Date.now() } });
  },
  
  setBrandPresets: (presets) => set({ brandPresets: presets }),
  setIsPreviewOpen: (open) => set({ isPreviewOpen: open }),
  setIsCaptionOpen: (open) => set({ isCaptionOpen: open }),
  setIsSaving: (saving) => set({ isSaving: saving }),
}));
