export type MediaType = 'folder' | 'photo' | 'audio' | 'video' | 'radio' | 'tvchannel';

export interface MediaItem {
  type: MediaType;
  title: string;
  description?: string;
  duration?: string;
  url: string;
  imageUrl?: string;
  titleKey?: string;
  descriptionKey?: string;
}

export interface FolderContent {
  contentTitle: string;
  contentImage: string;
  mediaItemList: MediaItem[];
}

export interface FolderData {
  slug: string[];
  content: FolderContent;
}

export interface NavigationEntry {
  label: string;
  href: string;
  icon: string;
}

export interface FolderNavigation {
  breadcrumbs: Array<{ label: string; href: string }>;
  entries: NavigationEntry[];
}

export interface CategoryDefinition {
  slug: string[];
  name: string;
  labelKey: string;
  icon: string;
}

export const ROOT_CATEGORIES: CategoryDefinition[] = [
  { slug: ['photos'], name: 'Photos', labelKey: 'categories.photos', icon: 'MdOutlinePhotoLibrary' },
  { slug: ['audios'], name: 'Audio', labelKey: 'categories.audios', icon: 'MdGraphicEq' },
  { slug: ['videos'], name: 'Video', labelKey: 'categories.videos', icon: 'MdOutlineMovie' },
  { slug: ['radios'], name: 'Radio', labelKey: 'categories.radios', icon: 'MdOutlineRadio' },
  { slug: ['tvchannels'], name: 'TV Channels', labelKey: 'categories.tvchannels', icon: 'MdOutlineLiveTv' },
];
