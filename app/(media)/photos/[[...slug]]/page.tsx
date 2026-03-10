import Link from "next/link";
import { MdArrowOutward } from "react-icons/md";
import { PhotoGallery } from "@/components/photos/PhotoGallery";
import { MediaGrid } from "@/components/media-grid/MediaGrid";
import {
  buildBreadcrumbs,
  createFolderLink,
  getAllFolderSlugs,
  getFolderContent,
  normaliseMediaItems,
} from "@/lib/content-loader";
import type { MediaItem } from "@/lib/media-types";

interface PhotoFolderPageProps {
  params: {
    slug?: string[];
  };
}

const PHOTO_DESCRIPTION_KEYS: Record<string, string> = {
  "Mountains, forests, and oceans": "photos.descriptions.mountains-forests-and-oceans",
  "Architectural highlights from major cities": "photos.descriptions.architectural-highlights-from-major-cities",
  "Evening glow over a seaside town": "photos.descriptions.evening-glow-over-a-seaside-town",
  "Sun-seekers on the waterfront boulevard": "photos.descriptions.sun-seekers-on-the-waterfront-boulevard",
};

const PHOTO_ROOT_HEADING_KEY = "photos.heading";
const PHOTO_GRID_SUBTITLE_KEY = "photos.gridSubtitle";
const PHOTO_GALLERY_HEADING_KEY = "photos.galleryHeading";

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
  const photoSlugs = slugs.filter((segments) => segments[0] === "photos");

  const params = photoSlugs
    .filter((segments) => segments.length > 1)
    .map((segments) => ({ slug: segments.slice(1) }));

  return [{ slug: [] }, ...params];
}

export default async function PhotoFolderPage({ params }: PhotoFolderPageProps) {
  const nestedSlug = params.slug ?? [];
  const folderSegments = ["photos", ...nestedSlug];
  const folder = await getFolderContent(folderSegments);
  const breadcrumbs = buildBreadcrumbs(folderSegments);
  const folderHeadingKey = folderSegments.length === 1 ? PHOTO_ROOT_HEADING_KEY : undefined;

  const normalisedItems = normaliseMediaItems(folder.mediaItemList);
  const folderItems = normalisedItems.filter((item) => item.type === "folder");
  const photoItems = normalisedItems.filter((item) => item.type === "photo");
  const photoCount = photoItems.length;

  const folderGridItems = folderItems.map((item) => ({
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl ?? "/content/images/photos.svg",
    href: resolveFolderHref(item),
    ctaIcon: <MdArrowOutward aria-hidden />,
    descriptionKey: item.description ? PHOTO_DESCRIPTION_KEYS[item.description] : undefined,
  }));

  const localizedPhotoItems = photoItems.map((item) => ({
    ...item,
    descriptionKey: item.description ? PHOTO_DESCRIPTION_KEYS[item.description] : undefined,
  }));

  const galleryHeading = folderGridItems.length > 0 ? "Featured Photos" : undefined;
  const galleryHeadingKey = folderGridItems.length > 0 ? PHOTO_GALLERY_HEADING_KEY : undefined;

  return (
    <div className="container py-5">
      <nav aria-label="Breadcrumbs" className="mb-4">
        <ol className="breadcrumb">
          {breadcrumbs.map((crumb) => (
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
          subtitle="Choose a photo collection"
          subtitleKey={PHOTO_GRID_SUBTITLE_KEY}
          items={folderGridItems}
        />
      ) : (
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-uppercase">{folder.contentTitle}</h1>
          {photoCount > 0 ? (
            <p className="text-secondary mb-0">
              {photoCount} photo{photoCount > 1 ? "s" : ""}
            </p>
          ) : null}
        </header>
      )}

      {photoCount > 0 ? (
        <PhotoGallery
          photos={localizedPhotoItems}
          heading={galleryHeading}
          headingKey={galleryHeadingKey}
        />
      ) : null}
    </div>
  );
}
