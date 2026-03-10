import { promises as fs } from 'fs';
import path from 'path';
import { notFound } from 'next/navigation';
import type { FolderContent, MediaItem } from './media-types';

const CONTENT_ROOT = path.join(process.cwd(), 'public', 'content');
const CONTENT_FILENAME = 'content.json';

async function readJsonFile<T>(filePath: string): Promise<T> {
  try {
    const file = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(file) as T;
  } catch (error) {
    console.error(`[content-loader] Failed to read ${filePath}`, error);
    throw error;
  }
}

function resolveContentPath(slugSegments: string[]): string {
  const relativePath = path.join(...slugSegments, CONTENT_FILENAME);
  return path.join(CONTENT_ROOT, relativePath);
}

export async function getFolderContent(slugSegments: string[] = []): Promise<FolderContent> {
  const segments = slugSegments.length > 0 ? slugSegments : [];
  const filePath = resolveContentPath(segments);

  try {
    const content = await readJsonFile<FolderContent>(filePath);
    return content;
  } catch (error) {
    return notFound();
  }
}

async function walkFolder(current: string[] = [], accumulator: string[][] = []): Promise<string[][]> {
  const content = await getFolderContent(current);

  accumulator.push(current);

  const folderItems = content.mediaItemList.filter((item) => item.type === 'folder');
  for (const folder of folderItems) {
    const target = folder.url.replace('/content/', '').replace(CONTENT_FILENAME, '').split('/').filter(Boolean);
    const nextSegments = target.length > 0 ? target : [...current, folder.title.toLowerCase()];
    // If folder URL already resolves deeper structure, use that, otherwise append title slug
    const cleanSegments = nextSegments[nextSegments.length - 1] === '' ? nextSegments.slice(0, -1) : nextSegments;
    const deduped = cleanSegments.length > 0 ? cleanSegments : current;
    if (!accumulator.some((existing) => existing.join('/') === deduped.join('/'))) {
      await walkFolder(deduped, accumulator);
    }
  }

  return accumulator;
}

export async function getAllFolderSlugs(): Promise<string[][]> {
  const slugs = await walkFolder([]);
  return slugs.filter((segments) => segments.length > 0);
}

export function buildBreadcrumbs(slugSegments: string[]): Array<{ label: string; href: string }> {
  const breadcrumbs: Array<{ label: string; href: string }> = [
    { label: 'Home', href: '/' },
  ];

  slugSegments.forEach((segment, index) => {
    const href = `/${slugSegments.slice(0, index + 1).join('/')}/`;
    const label = segment
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
    breadcrumbs.push({ label, href });
  });

  return breadcrumbs;
}

export function createFolderLink(slugSegments: string[]): string {
  if (slugSegments.length === 0) {
    return '/';
  }
  const url = `/${slugSegments.join('/')}/`;
  return url;
}

export function normaliseMediaItems(items: MediaItem[]): MediaItem[] {
  return items.map((item) => {
    if (item.type === 'photo' && !item.imageUrl) {
      return { ...item, imageUrl: item.url };
    }
    return item;
  });
}
