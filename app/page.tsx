import { MdArrowOutward } from "react-icons/md";
import { MediaGrid } from "@/components/media-grid/MediaGrid";
import { getFolderContent, normaliseMediaItems, createFolderLink } from "@/lib/content-loader";
import { ROOT_CATEGORIES, type MediaItem } from "@/lib/media-types";

const HOME_CATEGORY_COPY: Record<string, { titleKey?: string; descriptionKey?: string }> = {
  photos: {
    titleKey: "categories.photos",
    descriptionKey: "home.categories.photos.description",
  },
  audios: {
    titleKey: "categories.audios",
    descriptionKey: "home.categories.audios.description",
  },
  videos: {
    titleKey: "categories.videos",
    descriptionKey: "home.categories.videos.description",
  },
  radios: {
    titleKey: "categories.radios",
    descriptionKey: "home.categories.radios.description",
  },
  tvchannels: {
    titleKey: "categories.tvchannels",
    descriptionKey: "home.categories.tvchannels.description",
  },
  pages: {
    titleKey: "categories.pages",
    descriptionKey: "home.categories.pages.description",
  },
};

export default async function HomePage() {
  const root = await getFolderContent();
  const items = normaliseMediaItems(root.mediaItemList).filter(
    (item): item is MediaItem => item.type === "folder"
  );

  const gridItems = items.map((item) => {
    const matchingCategory = ROOT_CATEGORIES.find((category) =>
      item.url.includes(category.slug.join("/"))
    );
    const slugSegment = item.url.replace("/content/", "").split("/")[0] ?? item.title.toLowerCase();
    const copy = HOME_CATEGORY_COPY[slugSegment];

    return {
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl ?? "/content/images/placeholder.svg",
      href: matchingCategory ? createFolderLink(matchingCategory.slug) : createFolderLink([item.title.toLowerCase()]),
      ctaIcon: <MdArrowOutward aria-hidden />,
      titleKey: matchingCategory?.labelKey ?? copy?.titleKey,
      descriptionKey: copy?.descriptionKey,
    };
  });

  return (
    <MediaGrid
      heading="Explore Media"
      headingKey="home.heading"
      subtitle={root.contentTitle}
      subtitleKey="home.subtitle"
      items={gridItems}
    />
  );
}
