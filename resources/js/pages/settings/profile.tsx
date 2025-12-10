import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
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
    const [avatarUploadProgress, setAvatarUploadProgress] = useState<number | null>(null);
    const [coverUploadProgress, setCoverUploadProgress] = useState<number | null>(null);
    const [avatarUploadedPath, setAvatarUploadedPath] = useState<string | undefined>(undefined);
    const [coverUploadedPath, setCoverUploadedPath] = useState<string | undefined>(undefined);
    const [avatarSavedNow, setAvatarSavedNow] = useState(false);
    const [coverSavedNow, setCoverSavedNow] = useState(false);

    const [avatarPreview, setAvatarPreview] = useState<string | undefined>(
        // prefer current user avatar if present
        (auth.user && (auth.user as any).avatar) ?? undefined
    );
    const [coverPreview, setCoverPreview] = useState<string | undefined>(
        (auth.user && (auth.user as any).cover) ?? undefined
    );

    // Normalize initial preview URLs on mount so leading-slash URLs become absolute
    useEffect(() => {
        try {
            const origin = typeof window !== 'undefined' ? window.location.origin : '';
            if (auth?.user) {
                const a = (auth.user as any).avatar;
                const c = (auth.user as any).cover;
                if (a) {
                    setAvatarPreview((prev) => {
                        if (prev) return prev; // keep any existing (e.g. file object URL)
                        return a.startsWith('/') ? `${origin}${a}` : a;
                    });
                }
                if (c) {
                    setCoverPreview((prev) => {
                        if (prev) return prev;
                        return c.startsWith('/') ? `${origin}${c}` : c;
                    });
                }
            }
        } catch (e) {
            // ignore in SSR or unexpected cases
        }
    }, []);

    function onAvatarChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        const url = URL.createObjectURL(file);
        createdUrlsRef.current.push(url);
        setAvatarPreview(url);
        setAvatarSavedNow(false);
        // mark upload as started so the Save button can be disabled
        setAvatarUploadProgress(0);
        // start AJAX upload
        uploadFile(file, 'avatar')
            .then((res) => {
                if (res?.path) {
                    setAvatarUploadedPath(res.path);
                    // briefly show saved indicator
                    setAvatarSavedNow(true);
                    setTimeout(() => setAvatarSavedNow(false), 3000);
                }
                if (res?.url) {
                    setAvatarPreview(res.url);
                }
            })
            .catch(() => {
                // leave local preview
            })
            .finally(() => setAvatarUploadProgress(null));
    }

    function onCoverChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        const url = URL.createObjectURL(file);
        createdUrlsRef.current.push(url);
        setCoverPreview(url);
        setCoverSavedNow(false);
        // mark upload as started so the Save button can be disabled
        setCoverUploadProgress(0);
        uploadFile(file, 'cover')
            .then((res) => {
                if (res?.path) {
                    setCoverUploadedPath(res.path);
                    setCoverSavedNow(true);
                    setTimeout(() => setCoverSavedNow(false), 3000);
                }
                if (res?.url) {
                    setCoverPreview(res.url);
                }
            })
            .catch(() => {})
            .finally(() => setCoverUploadProgress(null));
    }

    function uploadFile(file: File, field: 'avatar' | 'cover') {
        return new Promise<{ path?: string; url?: string }>((resolve, reject) => {
            const form = new FormData();
            form.append('file', file);
            form.append('field', field);

            const xhr = new XMLHttpRequest();
            xhr.open('POST', '/settings/profile/upload');
            xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
            const tokenMeta = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null;
            if (tokenMeta?.content) {
                xhr.setRequestHeader('X-CSRF-TOKEN', tokenMeta.content);
            }

            xhr.upload.onprogress = (e) => {
                if (!e.lengthComputable) return;
                const pct = Math.round((e.loaded / e.total) * 100);
                if (field === 'avatar') setAvatarUploadProgress(pct);
                else setCoverUploadProgress(pct);
            };

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const json = JSON.parse(xhr.responseText);
                        resolve(json);
                    } catch (e) {
                        reject(e);
                    }
                } else {
                    reject(new Error('Upload failed'));
                }
            };

            xhr.onerror = () => reject(new Error('Upload error'));

            xhr.send(form);
        });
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

    async function removeField(field: 'avatar' | 'cover') {
        // This function is now used to open the confirmation dialog (see below)
        // Actual removal is handled by `performRemoveField` to allow modal confirmation.
        openRemoveDialog(field);
    }

    // Controlled dialog state for remove confirmation
    const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
    const [pendingRemoveField, setPendingRemoveField] = useState<'avatar' | 'cover' | null>(null);

    function openRemoveDialog(field: 'avatar' | 'cover') {
        setPendingRemoveField(field);
        setRemoveDialogOpen(true);
    }

    async function performRemoveField(field: 'avatar' | 'cover') {
        try {
            const tokenMeta = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null;
            const headers: Record<string, string> = { 'X-Requested-With': 'XMLHttpRequest' };
            if (tokenMeta?.content) headers['X-CSRF-TOKEN'] = tokenMeta.content;

            const body = new URLSearchParams();
            body.append('field', field);

            const res = await fetch('/settings/profile/remove', {
                method: 'POST',
                headers,
                body,
                credentials: 'same-origin',
            });

            if (!res.ok) throw new Error('Remove failed');
            const json = await res.json();

            if (json.success) {
                if (field === 'avatar') {
                    setAvatarPreview(undefined);
                    setAvatarUploadedPath(undefined);
                    setAvatarSavedNow(true);
                    setTimeout(() => setAvatarSavedNow(false), 3000);
                } else {
                    setCoverPreview(undefined);
                    setCoverUploadedPath(undefined);
                    setCoverSavedNow(true);
                    setTimeout(() => setCoverSavedNow(false), 3000);
                }
            }
        } catch (e) {
            // ignore
        } finally {
            setRemoveDialogOpen(false);
            setPendingRemoveField(null);
        }
    }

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
                                            <Label htmlFor="avatar" className="mb-2">{t('settings.profile.form.avatar')}</Label>
                                            <div
                                                className="relative cursor-pointer"
                                                onClick={() => avatarInputRef.current?.click()}
                                                role="button"
                                                aria-label={t('settings.profile.form.changeAvatar')}
                                            >
                                                <Avatar className="h-32 w-32">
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
                                                {avatarUploadProgress !== null && (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                                                        <div className="w-16 text-white text-sm font-medium">{avatarUploadProgress}%</div>
                                                    </div>
                                                )}
                                            </div>
                                            {avatarSavedNow && (
                                                <div className="mt-2 text-sm text-green-600">{t('settings.profile.form.saved')}</div>
                                            )}
                                            {(avatarPreview || (auth.user && (auth.user as any).avatar)) && (
                                                <button
                                                    type="button"
                                                    className="mt-2 text-sm text-red-500 hover:text-red-600"
                                                    onClick={() => removeField('avatar')}
                                                >
                                                    {t('settings.profile.form.remove')}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                        <div className="flex-1">
                                        <div className="flex justify-center">
                                            <Label htmlFor="cover" className="mb-2 text-center">{t('settings.profile.form.cover')}</Label>
                                        </div>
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
                                            {/* Inline help at bottom of cover box */}
                                            <div className="absolute bottom-0 left-0 w-full px-3 py-1 flex justify-center">
                                                <div className="text-sm text-neutral-700 dark:text-neutral-300 bg-white/70 dark:bg-black/60 rounded px-2 py-1">
                                                    {t('settings.profile.form.coverHelp')}
                                                </div>
                                            </div>
                                            <input
                                                ref={coverInputRef}
                                                id="cover"
                                                name="cover"
                                                type="file"
                                                accept="image/*"
                                                className="sr-only"
                                                onChange={onCoverChange}
                                            />
                                            {coverUploadProgress !== null && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                                                    <div className="text-white text-sm font-medium">{coverUploadProgress}%</div>
                                                </div>
                                            )}
                                        </div>
                                        
                                        {coverSavedNow && (
                                            <div className="mt-1 text-sm text-green-600">{t('settings.profile.form.saved')}</div>
                                        )}

                                        {/* Remove button centered under cover field */}
                                        {(coverPreview || (auth.user && (auth.user as any).cover)) && (
                                            <div className="flex justify-center mt-2">
                                                <button
                                                    type="button"
                                                    className="text-sm text-red-500 hover:text-red-600"
                                                    onClick={() => removeField('cover')}
                                                >
                                                    {t('settings.profile.form.remove')}
                                                </button>
                                            </div>
                                        )}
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
                                        disabled={processing || avatarUploadProgress !== null || coverUploadProgress !== null}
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
                                {/* Hidden inputs populated after successful AJAX upload so the server knows the stored path */}
                                {avatarUploadedPath && (
                                    <input type="hidden" name="avatar_uploaded" value={avatarUploadedPath} />
                                )}
                                {coverUploadedPath && (
                                    <input type="hidden" name="cover_uploaded" value={coverUploadedPath} />
                                )}
                            </>
                        )}
                    </Form>

                            {/* Remove confirmation dialog (used for avatar/cover removal) */}
                            <Dialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
                                <DialogContent>
                                    <DialogTitle>
                                        {t('settings.profile.form.removeDialogTitle')}
                                    </DialogTitle>
                                    <div className="text-sm text-muted-foreground">
                                        {pendingRemoveField === 'avatar' ? t('settings.profile.form.removeAvatarConfirm') : t('settings.profile.form.removeCoverConfirm')}
                                    </div>
                                    <div className="mt-4 flex justify-end gap-2">
                                        <DialogClose asChild>
                                            <Button variant="secondary" onClick={() => setRemoveDialogOpen(false)}>{t('settings.profile.form.removeDialogCancel')}</Button>
                                        </DialogClose>
                                        <Button variant="destructive" onClick={() => pendingRemoveField && performRemoveField(pendingRemoveField)}>{t('settings.profile.form.removeDialogConfirm')}</Button>
                                    </div>
                                </DialogContent>
                            </Dialog>

                                <Separator />

                    <DeleteUser />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
