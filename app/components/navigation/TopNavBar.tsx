"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SettingsMenu } from "../settings/SettingsMenu";
import { useSettings } from "../settings/SettingsProvider";
import { categoryIconMap } from "./icons";
import type { CategoryDefinition } from "../../lib/media-types";

interface TopNavBarProps {
  categories: CategoryDefinition[];
}

export function TopNavBar({ categories }: TopNavBarProps) {
  const pathname = usePathname();
  const { t } = useSettings();

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top">
      <div className="container">
        <Link className="navbar-brand" href="/">
          {t("app.brand")}
        </Link>
        <div className="collapse navbar-collapse show">
          <ul className="navbar-nav ms-auto align-items-center gap-2">
            {categories.map((category) => {
              const Icon = categoryIconMap[category.icon];
              const href = `/${category.slug.join('/')}/`;
              const isActive = pathname?.startsWith(href);

              return (
                <li className="nav-item" key={category.slug.join('/') }>
                  <Link
                    className={`nav-link d-flex align-items-center gap-2 ${isActive ? 'text-accent fw-semibold' : ''}`}
                    href={href}
                  >
                    {Icon ? <Icon aria-hidden /> : null}
                    <span>{t(category.labelKey, undefined, category.name)}</span>
                  </Link>
                </li>
              );
            })}
            <li className="nav-item">
              <SettingsMenu />
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
