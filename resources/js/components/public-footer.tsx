import { useTranslation } from 'react-i18next';

export function PublicFooter() {
    const { t } = useTranslation();

    return (
        <footer className="absolute bottom-0 left-0 right-0 text-center text-sm text-[#706f6c] dark:text-[#A1A09A] py-6 bg-[#FDFDFC] dark:bg-[#0a0a0a]">
            <p>{t('welcome.copyright', { year: new Date().getFullYear() })}</p>
        </footer>
    );
}