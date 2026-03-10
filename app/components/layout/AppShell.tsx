'use client';

import type { ReactNode } from 'react';

import { BurgerMenu } from '../navigation/BurgerMenu';
import { TopNavBar } from '../navigation/TopNavBar';
import { SettingsMenu } from '../settings/SettingsMenu';
import { useSettings } from '../settings/SettingsProvider';
import { ROOT_CATEGORIES } from '../../lib/media-types';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { t } = useSettings();
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-vh-100 d-flex flex-column">
      <header className="bg-white border-bottom">
        <div className="container d-flex justify-content-between align-items-center py-3 gap-3">
          <div className="d-flex align-items-center gap-3">
            <BurgerMenu categories={ROOT_CATEGORIES} />
            <span className="fw-bold fs-4 d-lg-none">{t('app.brand')}</span>
          </div>
          <div className="d-none d-lg-block w-100">
            <TopNavBar categories={ROOT_CATEGORIES} />
          </div>
          <div className="d-lg-none">
            <SettingsMenu />
          </div>
        </div>
      </header>
      <main className="flex-grow-1">{children}</main>
      <footer className="py-5 bg-white border-top mt-5">
        <div className="container text-center text-secondary">
          <small>{t('app.footer', { year: currentYear })}</small>
        </div>
      </footer>
    </div>
  );
}
