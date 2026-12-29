import "server-only";

import { promises as fs } from "fs";
import path from "path";
import { heroSlides as seedHeroSlides, type HeroSlide } from "@/data/heroSlides";

const STORE_FILE_PATH = path.join(process.cwd(), "data", "heroSlides.store.json");

function normalizeSlideImage(url: string): string {
  return url.trim();
}

function normalizeSlide(slide: HeroSlide): HeroSlide {
  return {
    id: slide.id.trim(),
    image: normalizeSlideImage(slide.image),
    title: slide.title.trim() || "اسلاید",
  };
}

function normalizeSlides(slides: HeroSlide[]): HeroSlide[] {
  return slides
    .map(normalizeSlide)
    .filter((slide) => slide.id && slide.image);
}

async function ensureStoreFile() {
  try {
    await fs.access(STORE_FILE_PATH);
  } catch {
    await fs.mkdir(path.dirname(STORE_FILE_PATH), { recursive: true });
    await fs.writeFile(
      STORE_FILE_PATH,
      JSON.stringify(normalizeSlides(seedHeroSlides), null, 2),
      "utf-8"
    );
  }
}

export async function getAllHeroSlidesFromStore(): Promise<HeroSlide[]> {
  await ensureStoreFile();
  const raw = await fs.readFile(STORE_FILE_PATH, "utf-8");
  const parsed = JSON.parse(raw) as HeroSlide[];
  const normalized = normalizeSlides(parsed);
  if (!normalized.length) {
    return normalizeSlides(seedHeroSlides);
  }
  return normalized;
}

export async function saveAllHeroSlidesToStore(slides: HeroSlide[]): Promise<void> {
  await ensureStoreFile();
  const normalized = normalizeSlides(slides);
  await fs.writeFile(STORE_FILE_PATH, JSON.stringify(normalized, null, 2), "utf-8");
}
