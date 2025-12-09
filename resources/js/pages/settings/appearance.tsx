import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

import AppearanceTabs from '@/components/appearance-tabs';
import HeadingSmall from '@/components/heading-small';
import { LanguageSwitcher } from '@/components/language-switcher';
import { type BreadcrumbItem } from '@/types';

import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    const { t } = useTranslation();

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('settings.appearance.breadcrumb'),
            href: editAppearance().url,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('settings.appearance.title')} />

            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall
                        title={t('settings.appearance.heading.title')}
                        description={t('settings.appearance.heading.description')}
                    />
                    <AppearanceTabs />

                    <HeadingSmall
                        title={t('settings.profile.language.title')}
                        description={t('settings.profile.language.description')}
                    />

                    <div className="flex items-center">
                        <LanguageSwitcher />
                    </div>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
