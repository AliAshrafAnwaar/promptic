import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useLanguage } from '@/contexts/LanguageContext';

export default function LanguageSwitcher({ className = '' }) {
    const { locale, setLocale, t } = useLanguage();

    return (
        <Select value={locale} onValueChange={setLocale}>
            <SelectTrigger className={`h-9 w-[120px] ${className}`}>
                <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="en">{t('lang.english')}</SelectItem>
                <SelectItem value="ar">{t('lang.arabic')}</SelectItem>
            </SelectContent>
        </Select>
    );
}
