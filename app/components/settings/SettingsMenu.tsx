'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useId, type ChangeEvent } from 'react';
import { MdClose, MdSettings } from 'react-icons/md';

import { LANGUAGE_OPTIONS, THEME_OPTIONS, useSettings } from './SettingsProvider';

export function SettingsMenu() {
  const { theme, language, setTheme, setLanguage, t } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const titleId = `${panelId}-title`;

  const toggleMenu = useCallback(() => {
    setIsOpen((previous) => !previous);
  }, []);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const themeOptions = useMemo(() => THEME_OPTIONS, []);
  const languageOptions = useMemo(() => LANGUAGE_OPTIONS, []);

  const handleOutsideClick = useCallback((event: MouseEvent) => {
    if (!isOpen) {
      return;
    }

    if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
      setIsOpen(false);
    }
  }, [isOpen]);

  const handleThemeChange = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    setTheme(event.target.value as typeof theme);
  }, [setTheme]);

  const handleLanguageChange = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    setLanguage(event.target.value as typeof language);
  }, [setLanguage]);

  useIsomorphicOutsideClick(handleOutsideClick, isOpen);

  return (
    <div className="position-relative" ref={containerRef}>
      <button
        type="button"
        className="btn btn-outline-secondary d-flex align-items-center gap-2"
        onClick={toggleMenu}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls={panelId}
      >
        <MdSettings aria-hidden />
        <span>{t('navigation.settings')}</span>
      </button>

      {isOpen ? (
        <div
          className="card shadow-sm settings-menu__panel"
          role="dialog"
          aria-modal="true"
          id={panelId}
          aria-labelledby={titleId}
        >
          <div className="card-header d-flex justify-content-between align-items-center">
            <h2 className="h6 mb-0" id={titleId}>
              {t('settings.title')}
            </h2>
            <button
              type="button"
              className="btn btn-link p-0"
              onClick={closeMenu}
              aria-label={t('buttons.close')}
            >
              <MdClose aria-hidden />
            </button>
          </div>
          <div className="card-body d-grid gap-3">
            <div>
              <label htmlFor="settings-theme" className="form-label mb-1">
                {t('settings.themeLabel')}
              </label>
              <p className="text-muted small mb-2">{t('settings.themeDescription')}</p>
              <select
                id="settings-theme"
                className="form-select form-select-sm"
                value={theme}
                onChange={handleThemeChange}
              >
                {themeOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {t(option.labelKey)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="settings-language" className="form-label mb-1">
                {t('settings.languageLabel')}
              </label>
              <p className="text-muted small mb-2">{t('settings.languageDescription')}</p>
              <select
                id="settings-language"
                className="form-select form-select-sm"
                value={language}
                onChange={handleLanguageChange}
              >
                {languageOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {t(option.labelKey)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function useIsomorphicOutsideClick(handler: (event: MouseEvent) => void, active: boolean) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!active) {
      return;
    }

    const listener = (event: MouseEvent) => {
      handlerRef.current(event);
    };

    document.addEventListener('mousedown', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
    };
  }, [active]);
}
