import "server-only";

import { promises as fs } from "fs";
import path from "path";
import { MadarChild, madarChildren as seedMadarChildren } from "@/data/madarChildren";

const STORE_FILE_PATH = path.join(process.cwd(), "data", "madarChildren.store.json");
export const MEDIA_FALLBACK_IMAGE = "/icons/minimalLogo.svg";

type VisualUpdatePayload = {
  mainImage?: string;
  galleryImages?: string[];
  videoUrl?: string | null;
  name?: string;
  title?: string;
  description?: string;
  fullDescription?: string;
};

function normalizeObjectStorageBaseUrl(raw: string): URL | null {
  const value = raw.trim();
  if (!value) {
    return null;
  }

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return new URL(value);
  }

  return new URL(`https://${value}`);
}

function rewritePathStyleToVirtualHosted(url: string): string {
  const endpoint = normalizeObjectStorageBaseUrl(
    process.env.OBJECT_STORAGE_ENDPOINT ?? ""
  );
  const bucket = (process.env.OBJECT_STORAGE_BUCKET ?? "").trim();

  if (!endpoint || !bucket) {
    return url;
  }

  const endpointPathStylePrefix = `${endpoint.origin}/${bucket}/`;
  if (!url.startsWith(endpointPathStylePrefix)) {
    return url;
  }

  const objectKey = url.slice(endpointPathStylePrefix.length);
  const virtualHostedBase = `${endpoint.protocol}//${bucket}.${endpoint.host}`;
  return `${virtualHostedBase}/${objectKey}`;
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return trimmed;
  }
  return rewritePathStyleToVirtualHosted(trimmed);
}

function normalizeGallery(galleryImages: string[]): string[] {
  const normalized = galleryImages.map(normalizeUrl).filter(Boolean);
  return Array.from(new Set(normalized));
}

function normalizeChild(child: MadarChild): MadarChild {
  const mainImage = normalizeUrl(child.mainImage ?? "");
  const galleryImages = normalizeGallery(child.galleryImages ?? []);
  const videoUrl = child.videoUrl?.trim() || undefined;
  const name = child.name.trim();
  const title = child.title.trim();
  const description = child.description.trim();
  const fullDescription = child.fullDescription.trim();

  if (mainImage && !galleryImages.includes(mainImage)) {
    galleryImages.unshift(mainImage);
  }

  return {
    ...child,
    name,
    title,
    mainImage,
    galleryImages,
    description,
    fullDescription,
    videoUrl,
  };
}

async function ensureStoreFile() {
  try {
    await fs.access(STORE_FILE_PATH);
  } catch {
    await fs.mkdir(path.dirname(STORE_FILE_PATH), { recursive: true });
    const normalizedSeed = seedMadarChildren.map(normalizeChild);
    await fs.writeFile(
      STORE_FILE_PATH,
      JSON.stringify(normalizedSeed, null, 2),
      "utf-8"
    );
  }
}

export async function getAllMadarChildrenFromStore(): Promise<MadarChild[]> {
  await ensureStoreFile();
  const raw = await fs.readFile(STORE_FILE_PATH, "utf-8");
  const parsed = JSON.parse(raw) as MadarChild[];
  return parsed.map(normalizeChild);
}

export async function saveAllMadarChildrenToStore(
  children: MadarChild[]
): Promise<void> {
  await ensureStoreFile();
  const normalized = children.map(normalizeChild);
  await fs.writeFile(STORE_FILE_PATH, JSON.stringify(normalized, null, 2), "utf-8");
}

export async function getMadarChildBySlugFromStore(
  slug: string
): Promise<MadarChild | undefined> {
  const children = await getAllMadarChildrenFromStore();
  return children.find((child) => child.slug === slug);
}

export async function updateMadarChildVisualContent(
  id: string,
  payload: VisualUpdatePayload
): Promise<MadarChild | undefined> {
  const children = await getAllMadarChildrenFromStore();
  const index = children.findIndex((child) => child.id === id);

  if (index === -1) {
    return undefined;
  }

  const current = children[index];
  const nextMainImage =
    payload.mainImage !== undefined
      ? normalizeUrl(payload.mainImage)
      : current.mainImage;
  const nextGallery =
    payload.galleryImages !== undefined
      ? normalizeGallery(payload.galleryImages)
      : current.galleryImages;
  const nextVideoUrl =
    payload.videoUrl !== undefined ? payload.videoUrl?.trim() || undefined : current.videoUrl;
  const nextName = payload.name !== undefined ? payload.name.trim() : current.name;
  const nextTitle = payload.title !== undefined ? payload.title.trim() : current.title;
  const nextDescription =
    payload.description !== undefined ? payload.description.trim() : current.description;
  const nextFullDescription =
    payload.fullDescription !== undefined
      ? payload.fullDescription.trim()
      : current.fullDescription;

  const updated = normalizeChild({
    ...current,
    name: nextName,
    title: nextTitle,
    mainImage: nextMainImage,
    galleryImages: nextGallery,
    description: nextDescription,
    fullDescription: nextFullDescription,
    videoUrl: nextVideoUrl,
  });

  children[index] = updated;
  await saveAllMadarChildrenToStore(children);
  return updated;
}
