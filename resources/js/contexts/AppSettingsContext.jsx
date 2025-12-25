import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translate } from '@/i18n/translations';

const AppSettingsContext = createContext(null);

const THEME_KEY = 'promptic.theme';
const LOCALE_KEY = 'promptic.locale';

function getSystemTheme() {
    if (typeof window === 'undefined') return 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
}

export function AppSettingsProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined') return 'dark';
        return localStorage.getItem(THEME_KEY) || getSystemTheme();
    });

    const [locale, setLocale] = useState(() => {
        if (typeof window === 'undefined') return 'en';
        return localStorage.getItem(LOCALE_KEY) || 'en';
    });

    useEffect(() => {
        if (typeof document === 'undefined') return;

        const root = document.documentElement;
        root.classList.toggle('dark', theme === 'dark');
        root.setAttribute('data-theme', theme);

        localStorage.setItem(THEME_KEY, theme);
    }, [theme]);

    useEffect(() => {
        if (typeof document === 'undefined') return;

        const root = document.documentElement;
        root.setAttribute('lang', locale);
        root.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');

        localStorage.setItem(LOCALE_KEY, locale);
    }, [locale]);

    const value = useMemo(() => {
        return {
            theme,
            setTheme,
            toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
            locale,
            setLocale,
            t: (key, vars) => translate(locale, key, vars),
        };
    }, [theme, locale]);

    return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings() {
    const ctx = useContext(AppSettingsContext);
    if (!ctx) {
        throw new Error('useAppSettings must be used within AppSettingsProvider');
    }
    return ctx;
}
