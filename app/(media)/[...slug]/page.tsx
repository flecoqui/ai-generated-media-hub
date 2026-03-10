import Link from "next/link";
import { MdArrowOutward } from "react-icons/md";
import { MediaGrid } from "@/components/media-grid/MediaGrid";
import {
  getFolderContent,
  buildBreadcrumbs,
  createFolderLink,
  normaliseMediaItems,
  getAllFolderSlugs,
} from "@/lib/content-loader";
import type { MediaItem } from "@/lib/media-types";

interface FolderPageProps {
  params: {
    slug?: string[];
  };
}

function resolveHref(item: MediaItem): string {
  if (item.type === "folder") {
    const trimmed = item.url.replace("/content/", "").replace("content.json", "");
    const slug = trimmed.split("/").filter(Boolean);
    return createFolderLink(slug);
  }

  if (item.url.startsWith("http://") || item.url.startsWith("https://") || item.url.startsWith("/")) {
    return item.url;
  }

  return "#";
}
export async function generateStaticParams() {
  const slugs = await getAllFolderSlugs();
  const excludedRoots = new Set(["photos", "audios", "videos", "radios", "tvchannels"]);
  return slugs
    .filter(
      (slugSegments: string[]) => slugSegments.length > 0 && !excludedRoots.has(slugSegments[0])
    )
  .map((slugSegments: string[]) => ({ slug: slugSegments }));
}

export const dynamic = "error";
export const dynamicParams = false;

export default async function FolderPage({ params }: FolderPageProps) {
  const slugSegments = params.slug ?? [];
  const folder = await getFolderContent(slugSegments);
  const breadcrumbs = buildBreadcrumbs(slugSegments);

  const items = normaliseMediaItems(folder.mediaItemList).map((item: MediaItem) => ({
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl ?? "/content/images/placeholder.svg",
    href: resolveHref(item),
    ctaIcon: <MdArrowOutward aria-hidden />,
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
      <MediaGrid heading={folder.contentTitle} subtitle="Browse available media" items={items} />
    </div>
  );
}
