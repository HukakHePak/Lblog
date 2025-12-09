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

interface DeletePostDialogProps {
    isOpen: boolean;
    onClose: () => void;
    postId: number;
    postTitle: string;
}

export function DeletePostDialog({ isOpen, onClose, postId, postTitle }: DeletePostDialogProps) {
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
                        Удалить пост
                    </DialogTitle>
                    <DialogDescription>
                        Вы уверены, что хотите удалить пост "{postTitle}"?
                        Это действие нельзя отменить.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        Отмена
                    </Button>
                    <Button variant="destructive" onClick={handleDelete}>
                        Удалить
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}