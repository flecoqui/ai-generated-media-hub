"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdClose, MdMenu } from "react-icons/md";
import { categoryIconMap } from "./icons";
import { useSettings } from "../settings/SettingsProvider";
import type { CategoryDefinition } from "../../lib/media-types";

interface BurgerMenuProps {
  categories: CategoryDefinition[];
}

export function BurgerMenu({ categories }: BurgerMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useSettings();

  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);
  const openLabel = t("navigation.open");
  const closeLabel = t("navigation.close");
  const exploreLabel = t("navigation.explore");

  return (
    <div className="d-lg-none">
      <button
        type="button"
        className="btn btn-link text-decoration-none text-dark"
        aria-label={isOpen ? closeLabel : openLabel}
        onClick={toggle}
      >
        {isOpen ? <MdClose size={28} aria-hidden /> : <MdMenu size={28} aria-hidden />}
      </button>
      {isOpen ? (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-white p-4" style={{ zIndex: 1040 }}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="h5 mb-0">{exploreLabel}</h2>
            <button type="button" className="btn btn-link text-dark" onClick={close} aria-label={closeLabel}>
              <MdClose size={28} aria-hidden />
            </button>
          </div>
          <ul className="list-unstyled d-flex flex-column gap-3">
            {categories.map((category) => {
              const Icon = categoryIconMap[category.icon];
              const href = `/${category.slug.join('/')}/`;
              const isActive = pathname?.startsWith(href);
              return (
                <li key={category.slug.join('/') }>
                  <Link
                    className={`d-flex align-items-center gap-3 fs-5 ${isActive ? 'text-accent fw-semibold' : 'text-dark'}`}
                    href={href}
                    onClick={close}
                  >
                    {Icon ? <Icon size={26} aria-hidden /> : null}
                    <span>{t(category.labelKey, undefined, category.name)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
