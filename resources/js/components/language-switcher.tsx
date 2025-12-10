import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import { useEffect } from 'react';

// Global language initializer component
export function LanguageInitializer() {
    const { i18n } = useTranslation();
    const { auth } = usePage<SharedData>().props;

    useEffect(() => {
        // Prefer a user-specific language when available, otherwise fall back
        // to the global language key. This ensures authenticated users still
        // get the global preference if their personal key is missing.
        const globalLang = localStorage.getItem('i18nextLng') || 'en';
        if (auth?.user?.id) {
            const userKey = `i18nextLng_${auth.user.id}`;
            const savedLang = localStorage.getItem(userKey);
            const langToUse = savedLang || globalLang;
            if (langToUse && langToUse !== i18n.language) {
                i18n.changeLanguage(langToUse);
            }
        } else {
            // For non-authenticated users, use global language
            if (globalLang !== i18n.language) {
                i18n.changeLanguage(globalLang);
            }
        }
    }, [auth?.user?.id, i18n]);

    return null; // This component doesn't render anything
}

export function LanguageSwitcher() {
    const { i18n } = useTranslation();
    const { auth } = usePage<SharedData>().props;

    const languages = [
        { code: 'ru', name: 'Русский' },
        { code: 'en', name: 'English' },
    ];

    const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

    const changeLanguage = (langCode: string) => {
        i18n.changeLanguage(langCode, () => {
            // Save to localStorage with user-specific key
            if (auth?.user?.id) {
                const userKey = `i18nextLng_${auth.user.id}`;
                localStorage.setItem(userKey, langCode);
            }
            localStorage.setItem('i18nextLng', langCode); // Keep global key for fallback
            document.cookie = `i18nextLng=${langCode}; path=/; max-age=31536000`; // 1 year
        });
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                    <Languages className="h-4 w-4 mr-2" />
                    {currentLanguage.name}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {languages.map((lang) => (
                    <DropdownMenuItem
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={i18n.language === lang.code ? 'bg-accent' : ''}
                    >
                        {lang.name}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}