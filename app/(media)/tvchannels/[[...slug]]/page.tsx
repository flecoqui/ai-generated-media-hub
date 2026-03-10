import Link from "next/link";
import { MdArrowOutward } from "react-icons/md";
import { TVPanel } from "@/components/tv/TVPanel";
import { MediaGrid } from "@/components/media-grid/MediaGrid";
import {
  buildBreadcrumbs,
  createFolderLink,
  getAllFolderSlugs,
  getFolderContent,
  normaliseMediaItems,
} from "@/lib/content-loader";
import type { MediaItem } from "@/lib/media-types";

interface TVFolderPageProps {
  params: {
    slug?: string[];
  };
}

const TV_DESCRIPTION_KEYS: Record<string, string> = {
  "Leading French television network": "tvchannels.descriptions.leading-french-television-network",
  "French public television service": "tvchannels.descriptions.french-public-television-service",
  "French regional public television": "tvchannels.descriptions.french-regional-public-television",
  "Premium French television channel": "tvchannels.descriptions.premium-french-television-channel",
  "French digital television channel": "tvchannels.descriptions.french-digital-television-channel",
  "French public educational television": "tvchannels.descriptions.french-public-educational-television",
  "French commercial television network": "tvchannels.descriptions.french-commercial-television-network",
  "arte television channel": "tvchannels.descriptions.arte-television-channel",
  "French children's television channel": "tvchannels.descriptions.french-children-s-television-channel",
  "French news television channel": "tvchannels.descriptions.french-news-television-channel",
  "French news and talk television channel": "tvchannels.descriptions.french-news-and-talk-television-channel",
  "French public news television channel": "tvchannels.descriptions.french-public-news-television-channel",
  "TV5Monde France Belgique Suisse Monaco television channel": "tvchannels.descriptions.tv5monde-france-belgique-suisse-monaco-television-channel",
  "French international news television channel": "tvchannels.descriptions.french-international-news-television-channel",
  "France 24 in English": "tvchannels.descriptions.france-24-in-english",
  "France 24 in French": "tvchannels.descriptions.france-24-in-french",
  "20 Minutes TV television channel": "tvchannels.descriptions.20-minutes-tv-television-channel",
  "French parliamentary television channel": "tvchannels.descriptions.french-parliamentary-television-channel",
  "Le Figaro IDF television channel": "tvchannels.descriptions.le-figaro-idf-television-channel",
  "French television channel for series and films": "tvchannels.descriptions.french-television-channel-for-series-and-films",
  "French general entertainment television channel": "tvchannels.descriptions.french-general-entertainment-television-channel",
  "French television channel": "tvchannels.descriptions.french-television-channel",
  "French sports television channel": "tvchannels.descriptions.french-sports-television-channel",
  "French entertainment television channel": "tvchannels.descriptions.french-entertainment-television-channel",
  "French documentary television channel": "tvchannels.descriptions.french-documentary-television-channel",
  "French lifestyle television channel": "tvchannels.descriptions.french-lifestyle-television-channel",
  "French animation television channel": "tvchannels.descriptions.french-animation-television-channel",
  "African news television channel": "tvchannels.descriptions.african-news-television-channel",
  "African sports television channel": "tvchannels.descriptions.african-sports-television-channel",
  "African news in French": "tvchannels.descriptions.african-news-in-french",
  "Alpe d’Huez TV television channel": "tvchannels.descriptions.alpe-d-huez-tv-television-channel",
  "French animal documentary channel": "tvchannels.descriptions.french-animal-documentary-channel",
  "Antenne Réunion television channel": "tvchannels.descriptions.antenne-reunion-television-channel",
  "French business news channel": "tvchannels.descriptions.french-business-news-channel",
  "Brionnais TV television channel": "tvchannels.descriptions.brionnais-tv-television-channel",
  "Canal 32 television channel": "tvchannels.descriptions.canal-32-television-channel",
  "Cannes Lérins TV television channel": "tvchannels.descriptions.cannes-lerins-tv-television-channel",
  "DBM TV television channel": "tvchannels.descriptions.dbm-tv-television-channel",
  "European news in French": "tvchannels.descriptions.european-news-in-french",
  "FashionTV Paris L'Original television channel": "tvchannels.descriptions.fashiontv-paris-l-original-television-channel",
  "French video game television channel": "tvchannels.descriptions.french-video-game-television-channel",
  "HANDICAP TV France television channel": "tvchannels.descriptions.handicap-tv-france-television-channel",
  "ILTV television channel": "tvchannels.descriptions.iltv-television-channel",
  "French Catholic television channel": "tvchannels.descriptions.french-catholic-television-channel",
  "Littoral FM television channel": "tvchannels.descriptions.littoral-fm-television-channel",
  "MDL television channel": "tvchannels.descriptions.mdl-television-channel",
  "Classical music television channel": "tvchannels.descriptions.classical-music-television-channel",
  "Monte Carlo Digital Television television channel": "tvchannels.descriptions.monte-carlo-digital-television-television-channel",
  "Music television channel": "tvchannels.descriptions.music-television-channel",
  "MyZen TV television channel": "tvchannels.descriptions.myzen-tv-television-channel",
  "NOVO19 television channel": "tvchannels.descriptions.novo19-television-channel",
  "P2M TV television channel": "tvchannels.descriptions.p2m-tv-television-channel",
  "Entertainment television channel": "tvchannels.descriptions.entertainment-television-channel",
  "Puissance TV television channel": "tvchannels.descriptions.puissance-tv-television-channel",
  "Travel and adventure television channel": "tvchannels.descriptions.travel-and-adventure-television-channel",
  "TV7 Colmar television channel": "tvchannels.descriptions.tv7-colmar-television-channel",
  "ViàMatélé television channel": "tvchannels.descriptions.viamatele-television-channel",
  "viàTéléPaese television channel": "tvchannels.descriptions.viatelepaese-television-channel",
};

const TV_ROOT_HEADING_KEY = "tvchannels.heading";
const TV_GRID_SUBTITLE_KEY = "tvchannels.gridSubtitle";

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
  const tvSlugs = slugs.filter((segments: string[]) => segments[0] === "tvchannels");

  const params = tvSlugs
    .filter((segments: string[]) => segments.length > 1)
    .map((segments: string[]) => ({ slug: segments.slice(1) }));

  return [{ slug: [] }, ...params];
}

export default async function TVFolderPage({ params }: TVFolderPageProps) {
  const nestedSlug = params.slug ?? [];
  const folderSegments = ["tvchannels", ...nestedSlug];
  const folder = await getFolderContent(folderSegments);
  const breadcrumbs = buildBreadcrumbs(folderSegments);
  const folderHeadingKey = folderSegments.length === 1 ? TV_ROOT_HEADING_KEY : undefined;

  const normalisedItems = normaliseMediaItems(folder.mediaItemList);
  const folderItems = normalisedItems.filter((item: MediaItem) => item.type === "folder");
  const tvItems = normalisedItems.filter((item: MediaItem) => item.type === "tvchannel");
  const tvCount = tvItems.length;

  const folderGridItems = folderItems.map((item: MediaItem) => ({
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl ?? "/content/images/tvchannels.svg",
    href: resolveFolderHref(item),
    ctaIcon: <MdArrowOutward aria-hidden />,
    descriptionKey: item.description ? TV_DESCRIPTION_KEYS[item.description] : undefined,
  }));

  const localizedTVItems = tvItems.map((item: MediaItem) => ({
    ...item,
    descriptionKey: item.description ? TV_DESCRIPTION_KEYS[item.description] : undefined,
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
          subtitle="Choose a channel category"
          subtitleKey={TV_GRID_SUBTITLE_KEY}
          items={folderGridItems}
        />
      ) : (
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-uppercase">{folder.contentTitle}</h1>
          {tvCount > 0 ? (
            <p className="text-secondary mb-0">
              {tvCount} channel{tvCount > 1 ? "s" : ""}
            </p>
          ) : null}
        </header>
      )}

      {tvCount > 0 ? (
        <div className="tv-panel-list" data-testid="tv-panel-list">
          {localizedTVItems.map((item: MediaItem) => (
            <TVPanel key={item.url} item={item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
