import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { edit, update } from '@/routes/profile';
import { send } from '@/routes/verification';
import { LanguageSwitcher } from '@/components/language-switcher';
import { useTranslation } from 'react-i18next';

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<SharedData>().props;
    const { t } = useTranslation();

    const avatarInputRef = useRef<HTMLInputElement | null>(null);
    const coverInputRef = useRef<HTMLInputElement | null>(null);
    const createdUrlsRef = useRef<string[]>([]);

    const [avatarPreview, setAvatarPreview] = useState<string | undefined>(
        // prefer current user avatar if present
        (auth.user && (auth.user as any).avatar) ?? undefined
    );
    const [coverPreview, setCoverPreview] = useState<string | undefined>(
        (auth.user && (auth.user as any).cover) ?? undefined
    );

    function onAvatarChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        const url = URL.createObjectURL(file);
        createdUrlsRef.current.push(url);
        setAvatarPreview(url);
    }

    function onCoverChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        const url = URL.createObjectURL(file);
        createdUrlsRef.current.push(url);
        setCoverPreview(url);
    }

    useEffect(() => {
        return () => {
            // revoke any created object URLs when unmounting
            createdUrlsRef.current.forEach((u) => {
                try {
                    URL.revokeObjectURL(u);
                } catch (e) {
                    // ignore
                }
            });
        };
    }, []);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t('settings.profile.breadcrumb'),
            href: edit().url,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t('settings.profile.title')} />

            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall
                        title={t('settings.profile.info.title')}
                        description={t('settings.profile.info.description')}
                    />

                    <Form
                        {...update.form()}
                        encType="multipart/form-data"
                        options={{
                            preserveScroll: true,
                        }}
                        className="space-y-6"
                    >
                        {({ processing, recentlySuccessful, errors }) => (
                            <>
                                {/* Avatar & Cover Upload Row */}
                                <div className="flex flex-col gap-4 md:flex-row md:items-start">
                                    <div className="flex items-center gap-4">
                                        <div className="flex flex-col items-center">
                                            <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">{t('settings.profile.form.avatar')}</label>
                                            <div
                                                className="relative cursor-pointer"
                                            >
                                                <Avatar className="h-20 w-20">
                                                    {avatarPreview ? (
                                                        // eslint-disable-next-line jsx-a11y/img-redundant-alt
                                                        <AvatarImage src={avatarPreview} alt="avatar preview" />
                                                    ) : (
                                                        <AvatarFallback className="text-xl">{(auth.user.name || '?')[0]?.toUpperCase() ?? '?'}</AvatarFallback>
                                                    )}
                                                </Avatar>
                                                <input
                                                    ref={avatarInputRef}
                                                    id="avatar"
                                                    name="avatar"
                                                    type="file"
                                                    accept="image/*"
                                                    className="sr-only"
                                                    onChange={onAvatarChange}
                                                />
                                            </div>
                                            <button type="button" className="mt-2 text-sm text-neutral-500 underline" onClick={() => avatarInputRef.current?.click()}>{t('settings.profile.form.changeAvatar')}</button>
                                        </div>
                                    </div>

                                    <div className="flex-1">
                                        <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">{t('settings.profile.form.cover')}</label>
                                        <div
                                            className="relative w-full h-32 overflow-hidden rounded-md bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center cursor-pointer"
                                            onClick={() => coverInputRef.current?.click()}
                                        >
                                            {coverPreview ? (
                                                // eslint-disable-next-line jsx-a11y/img-redundant-alt
                                                <img src={coverPreview} alt="cover preview" className="object-cover w-full h-full" />
                                            ) : (
                                                <div className="text-sm text-neutral-500">{t('settings.profile.form.coverPlaceholder')}</div>
                                            )}
                                            <input
                                                ref={coverInputRef}
                                                id="cover"
                                                name="cover"
                                                type="file"
                                                accept="image/*"
                                                className="sr-only"
                                                onChange={onCoverChange}
                                            />
                                        </div>
                                        <p className="mt-2 text-sm text-neutral-500">{t('settings.profile.form.coverHelp')}</p>
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="name">{t('settings.profile.form.name')}</Label>

                                    <Input
                                        id="name"
                                        className="mt-1 block w-full"
                                        defaultValue={auth.user.name}
                                        name="name"
                                        required
                                        autoComplete="name"
                                        placeholder={t('settings.profile.form.namePlaceholder')}
                                    />

                                    <InputError
                                        className="mt-2"
                                        message={errors.name}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="email">{t('settings.profile.form.email')}</Label>

                                    <Input
                                        id="email"
                                        type="email"
                                        className="mt-1 block w-full"
                                        defaultValue={auth.user.email}
                                        name="email"
                                        required
                                        autoComplete="username"
                                        placeholder={t('settings.profile.form.emailPlaceholder')}
                                    />

                                    <InputError
                                        className="mt-2"
                                        message={errors.email}
                                    />
                                </div>

                                {mustVerifyEmail &&
                                    auth.user.email_verified_at === null && (
                                        <div>
                                        <p className="-mt-4 text-sm text-muted-foreground">
                                            {t('settings.profile.form.emailUnverified')}{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                            >
                                                {t('settings.profile.form.resendVerification')}
                                            </Link>
                                        </p>                                            {status ===
                                                'verification-link-sent' && (
                                                <div className="mt-2 text-sm font-medium text-green-600">
                                                    {t('settings.profile.form.verificationSent')}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                <div className="flex items-center gap-4">
                                    <Button
                                        variant="outline"
                                        disabled={processing}
                                        data-test="update-profile-button"
                                    >
                                        {t('settings.profile.form.save')}
                                    </Button>

                                    <Transition
                                        show={recentlySuccessful}
                                        enter="transition ease-in-out"
                                        enterFrom="opacity-0"
                                        leave="transition ease-in-out"
                                        leaveTo="opacity-0"
                                    >
                                        <p className="text-sm text-neutral-600">
                                            {t('settings.profile.form.saved')}
                                        </p>
                                    </Transition>
                                </div>
                            </>
                        )}
                    </Form>

                    <Separator />

                    <DeleteUser />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
