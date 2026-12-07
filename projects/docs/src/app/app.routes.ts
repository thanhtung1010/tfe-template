import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: 'overview',
    },
    {
        path: 'overview',
        title: 'Overview — Pi UI',
        loadComponent: () =>
            import('./pages/overview/overview').then((m) => m.OverviewPageComponent),
    },
    {
        path: 'components/svg-loader',
        title: 'SvgLoader — Pi UI',
        loadComponent: () =>
            import('./pages/svg-loader-demo/svg-loader-demo').then(
                (m) => m.SvgLoaderDemoPageComponent
            ),
    },
    {
        path: 'components/button',
        title: 'Button — Pi UI',
        loadComponent: () =>
            import('./pages/button-demo/button-demo').then((m) => m.ButtonDemoPageComponent),
    },
    {
        path: 'components/typography',
        title: 'Typography — Pi UI',
        loadComponent: () =>
            import('./pages/typography-demo/typography-demo').then(
                (m) => m.TypographyDemoPageComponent
            ),
    },
    {
        path: 'components/float-button',
        title: 'FloatButton — Pi UI',
        loadComponent: () =>
            import('./pages/float-button-demo/float-button-demo').then(
                (m) => m.FloatButtonDemoPageComponent
            ),
    },
    {
        path: 'components/input',
        title: 'Input — Pi UI',
        loadComponent: () =>
            import('./pages/input-demo/input-demo').then((m) => m.InputDemoPageComponent),
    },
    {
        path: 'components/alert',
        title: 'Alert — Pi UI',
        loadComponent: () =>
            import('./pages/alert-demo/alert-demo').then((m) => m.AlertDemoPageComponent),
    },
    {
        path: '**',
        redirectTo: 'overview',
    },
];
