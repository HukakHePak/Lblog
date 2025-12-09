import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { BookOpen } from 'lucide-react';

interface UserGuideDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export function UserGuideDialog({ isOpen, onClose }: UserGuideDialogProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-blue-500" />
                        Руководство пользователя
                    </DialogTitle>
                    <DialogDescription>
                        Добро пожаловать в Lblog — ваш личный блог для творчества и общения!
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <h3 className="font-semibold">Основные возможности:</h3>
                        <ul className="list-disc list-inside space-y-1 mt-2">
                            <li>Создавайте посты с текстом и категориями</li>
                            <li>Управляйте постами: редактируйте и удаляйте</li>
                            <li>Безопасная авторизация и управление аккаунтом</li>
                            <li>Главная страница показывает все посты в вертикальной ленте</li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-semibold">Навигация:</h3>
                        <ul className="list-disc list-inside space-y-1 mt-2">
                            <li>Главная — список всех постов</li>
                            <li>Мои посты — управление вашими публикациями</li>
                            <li>Настройки — профиль и аккаунт</li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-semibold">Контакты:</h3>
                        <p className="mt-2">Для вопросов пишите на <a href="mailto:valsidalvonilb@outlook.com" className="text-blue-500 underline">valsidalvonilb@outlook.com</a></p>
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={onClose}>
                        Понятно
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}