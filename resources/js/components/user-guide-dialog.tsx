import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface UserGuideDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export function UserGuideDialog({ isOpen, onClose }: UserGuideDialogProps) {
    const { t } = useTranslation();

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-blue-500" />
                        {t('userGuide.title', 'User Guide')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('userGuide.welcome', 'Welcome to Lblog — your personal blogging platform!')}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div>
                        <h3 className="font-semibold">{t('userGuide.whatsNewTitle', "What's New (v2.0)")}</h3>
                        <p className="mt-2 text-sm text-muted-foreground">{t('userGuide.whatsNewIntro', 'Since the previous version we added a number of features and improvements:')}</p>
                        <ul className="list-disc list-inside space-y-1 mt-2">
                            <li>{t('userGuide.feature.comments', 'Refreshed comments UI and optimistic insertion')}</li>
                            <li>{t('userGuide.feature.reusableComponents', 'Reusable avatar and voting components')}</li>
                            <li>{t('userGuide.feature.uploads', 'Avatar & cover upload with progress and instant persistence')}</li>
                            <li>{t('userGuide.feature.coverProfile', 'Profile cover shown on user pages')}</li>
                            <li>{t('userGuide.feature.reportModal', 'Improved report modal with video guide')}</li>
                            <li>{t('userGuide.feature.dockerInfra', 'Docker/nginx/PHP upload fixes and symlink improvements')}</li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold">{t('userGuide.featuresTitle', 'Key features')}</h3>
                        <ul className="list-disc list-inside space-y-1 mt-2">
                            <li>{t('userGuide.feature.createPost', 'Create and edit posts with categories')}</li>
                            <li>{t('userGuide.feature.messaging', 'Private messaging between users')}</li>
                            <li>{t('userGuide.feature.settings', 'Profile settings, avatar and cover management')}</li>
                            <li>{t('userGuide.feature.i18n', 'Localisation (EN/RU) and accessible UI components')}</li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold">{t('userGuide.troubleshootTitle', 'Troubleshooting & Notes')}</h3>
                        <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                            <li>{t('userGuide.troubleshoot.uploadLimits', 'If uploads fail, try again later or contact support')}</li>
                            <li>{t('userGuide.troubleshoot.clearCache', 'If assets appear outdated, refresh the page or clear your browser cache')}</li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-semibold">{t('userGuide.contactTitle', 'Contact')}</h3>
                        <p className="mt-2 text-sm">
                            {t('userGuide.contactText', 'For questions or bug reports, email')} <a href="mailto:valsidalvonilb@outlook.com" className="text-blue-500 underline">valsidalvonilb@outlook.com</a>
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button onClick={onClose}>
                        {t('userGuide.closeButton', 'Got it')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}