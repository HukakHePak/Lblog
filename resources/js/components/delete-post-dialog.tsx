import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Trash2 } from 'lucide-react';
import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

interface DeletePostDialogProps {
    isOpen: boolean;
    onClose: () => void;
    postId: number;
    postTitle: string;
}

export function DeletePostDialog({ isOpen, onClose, postId, postTitle }: DeletePostDialogProps) {
    const { t } = useTranslation();
    const handleDelete = () => {
        router.delete(`/posts/${postId}`, {
            onSuccess: () => {
                onClose();
            },
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Trash2 className="h-5 w-5 text-red-500" />
                        {t('posts.confirmDelete')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('posts.deleteMessage', { title: postTitle })}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        {t('posts.cancel')}
                    </Button>
                    <Button variant="destructive" onClick={handleDelete}>
                        {t('posts.delete')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}