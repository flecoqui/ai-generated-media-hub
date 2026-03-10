"use client";

import { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { useSettings } from "../settings/SettingsProvider";

export interface MediaGridItem {
  title: string;
  description?: string;
  imageUrl: string;
  href: string;
  ctaIcon: ReactNode;
  titleKey?: string;
  descriptionKey?: string;
}

interface MediaGridProps {
  heading: string;
  subtitle?: string;
  items: MediaGridItem[];
  headingKey?: string;
  subtitleKey?: string;
  ariaLabelKey?: string;
}

export function MediaGrid({
  heading,
  subtitle,
  items,
  headingKey,
  subtitleKey,
  ariaLabelKey,
}: MediaGridProps) {
  const { t } = useSettings();

  const headingText = headingKey ? t(headingKey, undefined, heading) : heading;
  const subtitleText = subtitleKey && subtitle ? t(subtitleKey, undefined, subtitle) : subtitle;
  const ariaLabel = ariaLabelKey
    ? t(ariaLabelKey, { heading: headingText }, headingText)
    : t("media.gridAria", { heading: headingText }, headingText);

  return (
    <section className="container py-5">
      <header className="mb-4 text-center">
        <h1 className="fw-bold text-uppercase">{headingText}</h1>
        {subtitleText ? <p className="text-secondary mb-0">{subtitleText}</p> : null}
      </header>

      <div className="media-grid" role="list" aria-label={ariaLabel}>
        {items.map((item) => {
          const titleText = item.titleKey ? t(item.titleKey, undefined, item.title) : item.title;
          const descriptionText = item.descriptionKey
            ? t(item.descriptionKey, undefined, item.description ?? "")
            : item.description;

          return (
            <article key={item.href} className="media-card" role="listitem">
              <div className="w-100">
                <Image
                  src={item.imageUrl}
                  alt={titleText}
                  width={320}
                  height={200}
                  className="media-card__image"
                />
              </div>

              <div className="d-flex flex-column align-items-center gap-2">
                <h2 className="h5 mb-1">{titleText}</h2>
                {descriptionText ? (
                  <p className="text-secondary small mb-0">{descriptionText}</p>
                ) : null}
              </div>

              <Link
                href={item.href}
                className="media-card__cta"
                aria-label={t("buttons.open", { title: titleText }, `Open ${titleText}`)}
              >
                {item.ctaIcon}
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
