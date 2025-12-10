import type { CSSProperties } from 'react';

export default function Heading({
    title,
    description,
    size = 'default',
    weight = 'semibold',
    className,
    style,
}: {
    title: string;
    description?: string;
    size?: 'default' | 'large';
    weight?: 'normal' | 'semibold' | 'bold';
    className?: string;
    style?: CSSProperties;
}) {
    const sizeClass = size === 'large' ? 'text-2xl md:text-3xl tracking-tight' : 'text-xl tracking-tight';
    const weightClass = weight === 'bold' ? 'font-bold' : weight === 'semibold' ? 'font-semibold' : 'font-normal';
    const titleClass = `${sizeClass} ${weightClass}`;
    const descClass = size === 'large' ? 'text-base text-muted-foreground' : 'text-sm text-muted-foreground';

    return (
        <div className="mb-8 space-y-0.5">
            <h2 className={`${titleClass} ${className ?? ''}`} style={style}>{title}</h2>
            {description && (
                <p className={descClass}>{description}</p>
            )}
        </div>
    );
}
