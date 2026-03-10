import Link from "next/link";
import { MdArrowOutward } from "react-icons/md";
import { AudioPanel } from "@/components/audio/AudioPanel";
import { MediaGrid } from "@/components/media-grid/MediaGrid";
import {
  buildBreadcrumbs,
  createFolderLink,
  getAllFolderSlugs,
  getFolderContent,
  normaliseMediaItems,
} from "@/lib/content-loader";
import type { MediaItem } from "@/lib/media-types";

interface AudioFolderPageProps {
  params: {
    slug?: string[];
  };
}

const AUDIO_DESCRIPTION_KEYS: Record<string, string> = {
  "Alternative rock favorites": "audios.descriptions.alternative-rock-favorites",
  "Icelandic folk-pop moods": "audios.descriptions.icelandic-folk-pop-moods",
  "Electric jazz explorations": "audios.descriptions.electric-jazz-explorations",
  "BBC Radio 1 session recording": "audios.descriptions.bbc-radio-1-session-recording",
  "Unplugged reinterpretation": "audios.descriptions.unplugged-reinterpretation",
  "Warm acoustic opener": "audios.descriptions.warm-acoustic-opener",
  "Gentle love song rendition": "audios.descriptions.gentle-love-song-rendition",
  "Title track with Marcus Miller": "audios.descriptions.title-track-with-marcus-miller",
  "Atmospheric album closer": "audios.descriptions.atmospheric-album-closer",
};

const AUDIO_ROOT_HEADING_KEY = "audios.heading";
const AUDIO_GRID_SUBTITLE_KEY = "audios.gridSubtitle";

function resolveFolderHref(item: MediaItem): string {
  if (item.type !== "folder") {
    return "#";
  }

  const trimmed = item.url.replace("/content/", "").replace("content.json", "");
  const slug = trimmed.split("/").filter(Boolean);
  return createFolderLink(slug);
}

export async function generateStaticParams() {
  const slugs = await getAllFolderSlugs();
  const audioSlugs = slugs.filter((segments: string[]) => segments[0] === "audios");

  const params = audioSlugs
    .filter((segments: string[]) => segments.length > 1)
    .map((segments: string[]) => ({ slug: segments.slice(1) }));

  return [{ slug: [] }, ...params];
}

export default async function AudioFolderPage({ params }: AudioFolderPageProps) {
  const nestedSlug = params.slug ?? [];
  const folderSegments = ["audios", ...nestedSlug];
  const folder = await getFolderContent(folderSegments);
  const breadcrumbs = buildBreadcrumbs(folderSegments);
  const folderHeadingKey = folderSegments.length === 1 ? AUDIO_ROOT_HEADING_KEY : undefined;

  const normalisedItems = normaliseMediaItems(folder.mediaItemList);
  const folderItems = normalisedItems.filter((item: MediaItem) => item.type === "folder");
  const audioItems = normalisedItems.filter((item: MediaItem) => item.type === "audio");
  const audioCount = audioItems.length;

  const folderGridItems = folderItems.map((item: MediaItem) => ({
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl ?? "/content/images/audios.svg",
    href: resolveFolderHref(item),
    ctaIcon: <MdArrowOutward aria-hidden />,
    descriptionKey: item.description ? AUDIO_DESCRIPTION_KEYS[item.description] : undefined,
  }));

  const localizedAudioItems = audioItems.map((item: MediaItem) => ({
    ...item,
    descriptionKey: item.description ? AUDIO_DESCRIPTION_KEYS[item.description] : undefined,
  }));

  return (
    <div className="container py-5">
      <nav aria-label="Breadcrumbs" className="mb-4">
        <ol className="breadcrumb">
          {breadcrumbs.map((crumb: { label: string; href: string }) => (
            <li className="breadcrumb-item" key={crumb.href}>
              <Link href={crumb.href}>{crumb.label}</Link>
            </li>
          ))}
        </ol>
      </nav>

      {folderGridItems.length > 0 ? (
        <MediaGrid
          heading={folder.contentTitle}
          headingKey={folderHeadingKey}
          subtitle="Choose an artist or album"
          subtitleKey={AUDIO_GRID_SUBTITLE_KEY}
          items={folderGridItems}
        />
      ) : (
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-uppercase">{folder.contentTitle}</h1>
          {audioCount > 0 ? (
            <p className="text-secondary mb-0">
              {audioCount} track{audioCount > 1 ? "s" : ""}
            </p>
          ) : null}
        </header>
      )}

      {audioCount > 0 ? (
        <div className="audio-panel-list" data-testid="audio-panel-list">
          {localizedAudioItems.map((item: MediaItem) => (
            <AudioPanel key={item.url} item={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
