import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { Moon, Sun } from 'lucide-react';

export default function AppSettingsControls({ className = '' }) {
    const { theme, toggleTheme, locale, setLocale, t } = useAppSettings();

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <Select value={locale} onValueChange={setLocale} modal={false}>
                <SelectTrigger className="h-9 w-[120px] bg-background/60 border-border text-foreground">
                    <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                    <SelectItem value="en" className="text-foreground focus:bg-accent focus:text-accent-foreground">
                        {t('lang.english')}
                    </SelectItem>
                    <SelectItem value="ar" className="text-foreground focus:bg-accent focus:text-accent-foreground">
                        {t('lang.arabic')}
                    </SelectItem>
                </SelectContent>
            </Select>

            <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={toggleTheme}
                className="h-9 w-9"
                title={theme === 'dark' ? t('theme.light') : t('theme.dark')}
            >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
        </div>
    );
}
