import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { goBack } from '@/lib/navigation';
import { useTranslation } from 'react-i18next';

interface Props {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export default function BackButton({ children, className = '', onClick }: Props) {
  const { t } = useTranslation();

  const handle = (e?: React.MouseEvent) => {
    if (onClick) return onClick();
    goBack();
  };

  return (
    <Button variant="ghost" onClick={handle} className={className}>
      <ArrowLeft className="h-4 w-4 mr-2" />
      {children ?? t('common.back', 'Назад')}
    </Button>
  );
}
