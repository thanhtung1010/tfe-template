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
        path: 'components/icon',
        title: 'Icon — Pi UI',
        loadComponent: () =>
            import('./pages/icon-demo/icon-demo').then(
                (m) => m.IconDemoPageComponent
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
        title: 'Float Button — Pi UI',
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
        path: 'components/textarea',
        title: 'Textarea — Pi UI',
        loadComponent: () =>
            import('./pages/textarea-demo/textarea-demo').then(
                (m) => m.TextareaDemoPageComponent
            ),
    },
    {
        path: 'components/editor',
        title: 'Editor — Pi UI',
        loadComponent: () =>
            import('./pages/editor-demo/editor-demo').then((m) => m.EditorDemoPageComponent),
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
        title: 'Input Number — Pi UI',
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
        title: 'Page Header — Pi UI',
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
        path: 'components/tabs',
        title: 'Tabs — Pi UI',
        loadComponent: () =>
            import('./pages/tabs-demo/tabs-demo').then((m) => m.TabsDemoPageComponent),
    },
    {
        path: 'components/segmented',
        title: 'Segmented — Pi UI',
        loadComponent: () =>
            import('./pages/segmented-demo/segmented-demo').then(
                (m) => m.SegmentedDemoPageComponent
            ),
    },
    {
        path: 'components/anchor',
        title: 'Anchor — Pi UI',
        loadComponent: () =>
            import('./pages/anchor-demo/anchor-demo').then((m) => m.AnchorDemoPageComponent),
    },
    {
        path: 'components/card',
        title: 'Card — Pi UI',
        loadComponent: () =>
            import('./pages/card-demo/card-demo').then((m) => m.CardDemoPageComponent),
    },
    {
        path: 'components/descriptions',
        title: 'Descriptions — Pi UI',
        loadComponent: () =>
            import('./pages/descriptions-demo/descriptions-demo').then(
                (m) => m.DescriptionsDemoPageComponent
            ),
    },
    {
        path: 'components/collapse',
        title: 'Collapse — Pi UI',
        loadComponent: () =>
            import('./pages/collapse-demo/collapse-demo').then(
                (m) => m.CollapseDemoPageComponent
            ),
    },
    {
        path: 'components/timeline',
        title: 'Timeline — Pi UI',
        loadComponent: () =>
            import('./pages/timeline-demo/timeline-demo').then(
                (m) => m.TimelineDemoPageComponent
            ),
    },
    {
        path: 'components/modal',
        title: 'Modal — Pi UI',
        loadComponent: () =>
            import('./pages/modal-demo/modal-demo').then((m) => m.ModalDemoPageComponent),
    },
    {
        path: 'components/drawer',
        title: 'Drawer — Pi UI',
        loadComponent: () =>
            import('./pages/drawer-demo/drawer-demo').then((m) => m.DrawerDemoPageComponent),
    },
    {
        path: 'components/message',
        title: 'Message — Pi UI',
        loadComponent: () =>
            import('./pages/message-demo/message-demo').then((m) => m.MessageDemoPageComponent),
    },
    {
        path: 'components/notification',
        title: 'Notification — Pi UI',
        loadComponent: () =>
            import('./pages/notification-demo/notification-demo').then(
                (m) => m.NotificationDemoPageComponent
            ),
    },
    {
        path: 'components/tooltip',
        title: 'Tooltip — Pi UI',
        loadComponent: () =>
            import('./pages/tooltip-demo/tooltip-demo').then(
                (m) => m.TooltipDemoPageComponent
            ),
    },
    {
        path: 'components/popover',
        title: 'Popover — Pi UI',
        loadComponent: () =>
            import('./pages/popover-demo/popover-demo').then(
                (m) => m.PopoverDemoPageComponent
            ),
    },
    {
        path: 'components/popconfirm',
        title: 'Popconfirm — Pi UI',
        loadComponent: () =>
            import('./pages/popconfirm-demo/popconfirm-demo').then(
                (m) => m.PopconfirmDemoPageComponent
            ),
    },
    {
        path: 'components/dropdown',
        title: 'Dropdown — Pi UI',
        loadComponent: () =>
            import('./pages/dropdown-demo/dropdown-demo').then(
                (m) => m.DropdownDemoPageComponent
            ),
    },
    {
        path: 'components/menu',
        title: 'Menu — Pi UI',
        loadComponent: () =>
            import('./pages/menu-demo/menu-demo').then((m) => m.MenuDemoPageComponent),
    },
    {
        path: 'components/form',
        title: 'Form — Pi UI',
        loadComponent: () =>
            import('./pages/form-demo/form-demo').then((m) => m.FormDemoPageComponent),
    },
    {
        path: 'components/upload',
        title: 'Upload — Pi UI',
        loadComponent: () =>
            import('./pages/upload-demo/upload-demo').then((m) => m.UploadDemoPageComponent),
    },
    {
        path: 'components/select',
        title: 'Select — Pi UI',
        loadComponent: () =>
            import('./pages/select-demo/select-demo').then((m) => m.SelectDemoPageComponent),
    },
    {
        path: 'components/date-picker',
        title: 'Date Picker — Pi UI',
        loadComponent: () =>
            import('./pages/date-picker-demo/date-picker-demo').then(
                (m) => m.DatePickerDemoPageComponent
            ),
    },
    {
        path: 'components/time-picker',
        title: 'Time Picker — Pi UI',
        loadComponent: () =>
            import('./pages/time-picker-demo/time-picker-demo').then(
                (m) => m.TimePickerDemoPageComponent
            ),
    },
    {
        path: 'components/table',
        title: 'Table — Pi UI',
        loadComponent: () =>
            import('./pages/table-demo/table-demo').then((m) => m.TableDemoPageComponent),
    },
    {
        path: 'components/tree',
        title: 'Tree — Pi UI',
        loadComponent: () =>
            import('./pages/tree-demo/tree-demo').then((m) => m.TreeDemoPageComponent),
    },
    {
        path: '**',
        redirectTo: 'overview',
    },
];
