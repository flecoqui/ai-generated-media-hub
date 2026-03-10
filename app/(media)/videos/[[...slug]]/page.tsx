import Link from "next/link";
import { MdArrowOutward } from "react-icons/md";
import { VideoPanel } from "@/components/video/VideoPanel";
import { MediaGrid } from "@/components/media-grid/MediaGrid";
import {
  buildBreadcrumbs,
  createFolderLink,
  getAllFolderSlugs,
  getFolderContent,
  normaliseMediaItems,
} from "@/lib/content-loader";
import type { MediaItem } from "@/lib/media-types";

interface VideoFolderPageProps {
  params: {
    slug?: string[];
  };
}

const VIDEO_DESCRIPTION_KEYS: Record<string, string> = {
  "Character-driven storytelling": "videos.descriptions.character-driven-storytelling",
  "Real-world perspectives": "videos.descriptions.real-world-perspectives",
  "A family saga set in icy frontiers": "videos.descriptions.a-family-saga-set-in-icy-frontiers",
  "Urban lives colliding in neon skylines": "videos.descriptions.urban-lives-colliding-in-neon-skylines",
  "Tracking climate change through the tides": "videos.descriptions.tracking-climate-change-through-the-tides",
  "Extended interviews with marine researchers": "videos.descriptions.extended-interviews-with-marine-researchers",
};

const VIDEO_ROOT_HEADING_KEY = "videos.heading";
const VIDEO_GRID_SUBTITLE_KEY = "videos.gridSubtitle";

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
  const videoSlugs = slugs.filter((segments: string[]) => segments[0] === "videos");

  const params = videoSlugs
    .filter((segments: string[]) => segments.length > 1)
    .map((segments: string[]) => ({ slug: segments.slice(1) }));

  return [{ slug: [] }, ...params];
}

export default async function VideoFolderPage({ params }: VideoFolderPageProps) {
  const nestedSlug = params.slug ?? [];
  const folderSegments = ["videos", ...nestedSlug];
  const folder = await getFolderContent(folderSegments);
  const breadcrumbs = buildBreadcrumbs(folderSegments);
  const folderHeadingKey = folderSegments.length === 1 ? VIDEO_ROOT_HEADING_KEY : undefined;

  const normalisedItems = normaliseMediaItems(folder.mediaItemList);
  const folderItems = normalisedItems.filter((item: MediaItem) => item.type === "folder");
  const videoItems = normalisedItems.filter((item: MediaItem) => item.type === "video");
  const videoCount = videoItems.length;

  const folderGridItems = folderItems.map((item: MediaItem) => ({
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl ?? "/content/images/videos.svg",
    href: resolveFolderHref(item),
    ctaIcon: <MdArrowOutward aria-hidden />,
    descriptionKey: item.description ? VIDEO_DESCRIPTION_KEYS[item.description] : undefined,
  }));

  const localizedVideoItems = videoItems.map((item: MediaItem) => ({
    ...item,
    descriptionKey: item.description ? VIDEO_DESCRIPTION_KEYS[item.description] : undefined,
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
          subtitle="Choose a video collection"
          subtitleKey={VIDEO_GRID_SUBTITLE_KEY}
          items={folderGridItems}
        />
      ) : (
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-uppercase">{folder.contentTitle}</h1>
          {videoCount > 0 ? (
            <p className="text-secondary mb-0">
              {videoCount} video{videoCount > 1 ? "s" : ""}
            </p>
          ) : null}
        </header>
      )}

      {videoCount > 0 ? (
        <div className="video-panel-list" data-testid="video-panel-list">
          {localizedVideoItems.map((item: MediaItem) => (
            <VideoPanel key={item.url} item={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
