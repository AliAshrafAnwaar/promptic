import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translate } from '@/i18n/translations';

const LanguageContext = createContext(null);

const LOCALE_KEY = 'promptic.locale';

export function LanguageProvider({ children }) {
    const [locale, setLocale] = useState(() => {
        if (typeof window === 'undefined') return 'en';
        return localStorage.getItem(LOCALE_KEY) || 'en';
    });

    useEffect(() => {
        if (typeof document === 'undefined') return;

        const root = document.documentElement;
        root.setAttribute('lang', locale);
        root.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');

        localStorage.setItem(LOCALE_KEY, locale);
    }, [locale]);

    const value = useMemo(() => {
        return {
            locale,
            setLocale,
            t: (key, vars) => translate(locale, key, vars),
        };
    }, [locale]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
    return ctx;
}
