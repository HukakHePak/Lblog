import '../css/app.css';
import './i18n';

import ahegaoLight from '../images/ahegao-light.jpg';
import ahegaoDark from '../images/ahegao-dark.jpg';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';

// Set theme images as CSS variables
document.documentElement.style.setProperty('--ahegao-light-url', `url(${ahegaoLight})`);
document.documentElement.style.setProperty('--ahegao-dark-url', `url(${ahegaoDark})`);

const appName = import.meta.env.VITE_APP_NAME || 'Lblog';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <StrictMode>
                <Suspense fallback={<div>Loading...</div>}>
                    <App {...props} />
                </Suspense>
            </StrictMode>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
