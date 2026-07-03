import Dexie, { type Table } from 'dexie';
import type { CarouselProject, BrandPreset } from '@/types';

class CarouselDB extends Dexie {
  projects!: Table<CarouselProject>;
  brandPresets!: Table<BrandPreset>;

  constructor() {
    super('carousel-studio');
    this.version(1).stores({
      projects: 'id, name, createdAt, updatedAt',
      brandPresets: 'id, name',
    });
  }
}

export const db = new CarouselDB();

// Project CRUD
export async function getAllProjects(): Promise<CarouselProject[]> {
  return db.projects.orderBy('updatedAt').reverse().toArray();
}

export async function getProject(id: string): Promise<CarouselProject | undefined> {
  return db.projects.get(id);
}

export async function saveProject(project: CarouselProject): Promise<void> {
  await db.projects.put({ ...project, updatedAt: Date.now() });
}

export async function deleteProject(id: string): Promise<void> {
  await db.projects.delete(id);
}

// Brand Presets CRUD
export async function getAllBrandPresets(): Promise<BrandPreset[]> {
  return db.brandPresets.toArray();
}

export async function saveBrandPreset(preset: BrandPreset): Promise<void> {
  await db.brandPresets.put(preset);
}

export async function deleteBrandPreset(id: string): Promise<void> {
  await db.brandPresets.delete(id);
}
