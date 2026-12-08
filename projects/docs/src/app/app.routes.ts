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
        path: 'components/divider',
        title: 'Divider — Pi UI',
        loadComponent: () =>
            import('./pages/divider-demo/divider-demo').then((m) => m.DividerDemoPageComponent),
    },
    {
        path: 'components/flex',
        title: 'Flex — Pi UI',
        loadComponent: () =>
            import('./pages/flex-demo/flex-demo').then((m) => m.FlexDemoPageComponent),
    },
    {
        path: 'components/grid',
        title: 'Grid — Pi UI',
        loadComponent: () =>
            import('./pages/grid-demo/grid-demo').then((m) => m.GridDemoPageComponent),
    },
    {
        path: 'components/layout',
        title: 'Layout — Pi UI',
        loadComponent: () =>
            import('./pages/layout-demo/layout-demo').then((m) => m.LayoutDemoPageComponent),
    },
    {
        path: 'components/space',
        title: 'Space — Pi UI',
        loadComponent: () =>
            import('./pages/space-demo/space-demo').then((m) => m.SpaceDemoPageComponent),
    },
    {
        path: 'components/splitter',
        title: 'Splitter — Pi UI',
        loadComponent: () =>
            import('./pages/splitter-demo/splitter-demo').then(
                (m) => m.SplitterDemoPageComponent
            ),
    },
    {
        path: 'components/input',
        title: 'Input — Pi UI',
        loadComponent: () =>
            import('./pages/input-demo/input-demo').then((m) => m.InputDemoPageComponent),
    },
    {
        path: 'components/checkbox',
        title: 'Checkbox — Pi UI',
        loadComponent: () =>
            import('./pages/checkbox-demo/checkbox-demo').then(
                (m) => m.CheckboxDemoPageComponent
            ),
    },
    {
        path: 'components/radio',
        title: 'Radio — Pi UI',
        loadComponent: () =>
            import('./pages/radio-demo/radio-demo').then((m) => m.RadioDemoPageComponent),
    },
    {
        path: 'components/switch',
        title: 'Switch — Pi UI',
        loadComponent: () =>
            import('./pages/switch-demo/switch-demo').then((m) => m.SwitchDemoPageComponent),
    },
    {
        path: 'components/input-number',
        title: 'InputNumber — Pi UI',
        loadComponent: () =>
            import('./pages/input-number-demo/input-number-demo').then(
                (m) => m.InputNumberDemoPageComponent
            ),
    },
    {
        path: 'components/alert',
        title: 'Alert — Pi UI',
        loadComponent: () =>
            import('./pages/alert-demo/alert-demo').then((m) => m.AlertDemoPageComponent),
    },
    {
        path: 'components/avatar',
        title: 'Avatar — Pi UI',
        loadComponent: () =>
            import('./pages/avatar-demo/avatar-demo').then((m) => m.AvatarDemoPageComponent),
    },
    {
        path: 'components/badge',
        title: 'Badge — Pi UI',
        loadComponent: () =>
            import('./pages/badge-demo/badge-demo').then((m) => m.BadgeDemoPageComponent),
    },
    {
        path: 'components/tag',
        title: 'Tag — Pi UI',
        loadComponent: () =>
            import('./pages/tag-demo/tag-demo').then((m) => m.TagDemoPageComponent),
    },
    {
        path: 'components/empty',
        title: 'Empty — Pi UI',
        loadComponent: () =>
            import('./pages/empty-demo/empty-demo').then((m) => m.EmptyDemoPageComponent),
    },
    {
        path: 'components/spin',
        title: 'Spin — Pi UI',
        loadComponent: () =>
            import('./pages/spin-demo/spin-demo').then((m) => m.SpinDemoPageComponent),
    },
    {
        path: 'components/skeleton',
        title: 'Skeleton — Pi UI',
        loadComponent: () =>
            import('./pages/skeleton-demo/skeleton-demo').then(
                (m) => m.SkeletonDemoPageComponent
            ),
    },
    {
        path: 'components/progress',
        title: 'Progress — Pi UI',
        loadComponent: () =>
            import('./pages/progress-demo/progress-demo').then(
                (m) => m.ProgressDemoPageComponent
            ),
    },
    {
        path: 'components/result',
        title: 'Result — Pi UI',
        loadComponent: () =>
            import('./pages/result-demo/result-demo').then((m) => m.ResultDemoPageComponent),
    },
    {
        path: 'components/breadcrumb',
        title: 'Breadcrumb — Pi UI',
        loadComponent: () =>
            import('./pages/breadcrumb-demo/breadcrumb-demo').then(
                (m) => m.BreadcrumbDemoPageComponent
            ),
    },
    {
        path: 'components/page-header',
        title: 'PageHeader — Pi UI',
        loadComponent: () =>
            import('./pages/page-header-demo/page-header-demo').then(
                (m) => m.PageHeaderDemoPageComponent
            ),
    },
    {
        path: 'components/steps',
        title: 'Steps — Pi UI',
        loadComponent: () =>
            import('./pages/steps-demo/steps-demo').then((m) => m.StepsDemoPageComponent),
    },
    {
        path: 'components/pagination',
        title: 'Pagination — Pi UI',
        loadComponent: () =>
            import('./pages/pagination-demo/pagination-demo').then(
                (m) => m.PaginationDemoPageComponent
            ),
    },
    {
        path: '**',
        redirectTo: 'overview',
    },
];
