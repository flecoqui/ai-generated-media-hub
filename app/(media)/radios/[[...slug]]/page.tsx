import Link from "next/link";
import { MdArrowOutward } from "react-icons/md";
import { RadioPanel } from "@/components/radio/RadioPanel";
import { MediaGrid } from "@/components/media-grid/MediaGrid";
import {
  buildBreadcrumbs,
  createFolderLink,
  getAllFolderSlugs,
  getFolderContent,
  normaliseMediaItems,
} from "@/lib/content-loader";
import type { MediaItem } from "@/lib/media-types";

interface RadioFolderPageProps {
  params: {
    slug?: string[];
  };
}

const RADIO_DESCRIPTION_KEYS: Record<string, string> = {
  "France Inter": "radios.descriptions.france-inter",
  "France Info": "radios.descriptions.france-info",
  FIP: "radios.descriptions.fip",
  "France Culture": "radios.descriptions.france-culture",
  "France Musique": "radios.descriptions.france-musique",
  RMC: "radios.descriptions.rmc",
  EUROPE1: "radios.descriptions.europe1",
  RTL: "radios.descriptions.rtl",
  "France Bleu Armorique": "radios.descriptions.france-bleu-armorique",
  "Radio Bonheur": "radios.descriptions.radio-bonheur",
};

const RADIO_ROOT_HEADING_KEY = "radios.heading";
const RADIO_GRID_SUBTITLE_KEY = "radios.gridSubtitle";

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
  const radioSlugs = slugs.filter((segments: string[]) => segments[0] === "radios");

  const params = radioSlugs
    .filter((segments: string[]) => segments.length > 1)
    .map((segments: string[]) => ({ slug: segments.slice(1) }));

  return [{ slug: [] }, ...params];
}

export default async function RadioFolderPage({ params }: RadioFolderPageProps) {
  const nestedSlug = params.slug ?? [];
  const folderSegments = ["radios", ...nestedSlug];
  const folder = await getFolderContent(folderSegments);
  const breadcrumbs = buildBreadcrumbs(folderSegments);
  const folderHeadingKey = folderSegments.length === 1 ? RADIO_ROOT_HEADING_KEY : undefined;

  const normalisedItems = normaliseMediaItems(folder.mediaItemList);
  const folderItems = normalisedItems.filter((item: MediaItem) => item.type === "folder");
  const radioItems = normalisedItems.filter((item: MediaItem) => item.type === "radio");

  const folderGridItems = folderItems.map((item: MediaItem) => ({
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl ?? "/content/images/radios.svg",
    href: resolveFolderHref(item),
    ctaIcon: <MdArrowOutward aria-hidden />,
    descriptionKey: item.title ? RADIO_DESCRIPTION_KEYS[item.title] : undefined,
  }));

  const localizedRadioItems = radioItems.map((item: MediaItem) => ({
    ...item,
    descriptionKey: RADIO_DESCRIPTION_KEYS[item.title],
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
          subtitle="Choose a radio category"
          subtitleKey={RADIO_GRID_SUBTITLE_KEY}
          items={folderGridItems}
        />
      ) : (
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-uppercase">{folder.contentTitle}</h1>
          {radioItems.length > 0 ? (
            <p className="text-secondary mb-0">
              {radioItems.length} station{radioItems.length > 1 ? "s" : ""}
            </p>
          ) : null}
        </header>
      )}

      {radioItems.length > 0 ? (
        <div className="radio-panel-list" data-testid="radio-panel-list">
          {localizedRadioItems.map((item: MediaItem) => (
            <RadioPanel key={item.url} item={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
