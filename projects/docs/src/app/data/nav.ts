export type DOCS_ITEM_STATUS = 'ready' | 'planned';

export interface IDocsNavItem {
    readonly title: string;
    readonly subtitle?: string;
    readonly route?: string;
    readonly status: DOCS_ITEM_STATUS;
    readonly entryPoint?: string;
}

export interface IDocsNavCategory {
    readonly name: string;
    readonly items: readonly IDocsNavItem[];
}

export const DOCS_NAV_CATEGORIES: readonly IDocsNavCategory[] = [
    {
        name: 'General',
        items: [
            {
                title: 'SvgLoader',
                subtitle: 'Icon & Sprite',
                route: '/components/svg-loader',
                status: 'ready',
                entryPoint: 'pi/svg-loader',
            },
            {
                title: 'Button',
                route: '/components/button',
                status: 'ready',
                entryPoint: 'pi/button',
            },
            {
                title: 'Typography',
                route: '/components/typography',
                status: 'ready',
                entryPoint: 'pi/typography',
            },
            {
                title: 'FloatButton',
                route: '/components/float-button',
                status: 'ready',
                entryPoint: 'pi/float-button',
            },
        ],
    },
    {
        name: 'Layout',
        items: [
            {
                title: 'Divider',
                route: '/components/divider',
                status: 'ready',
                entryPoint: 'pi/divider',
            },
            {
                title: 'Flex',
                route: '/components/flex',
                status: 'ready',
                entryPoint: 'pi/flex',
            },
            {
                title: 'Grid',
                route: '/components/grid',
                status: 'ready',
                entryPoint: 'pi/grid',
            },
            {
                title: 'Layout',
                route: '/components/layout',
                status: 'ready',
                entryPoint: 'pi/layout',
            },
            {
                title: 'Space',
                route: '/components/space',
                status: 'ready',
                entryPoint: 'pi/space',
            },
            {
                title: 'Splitter',
                route: '/components/splitter',
                status: 'ready',
                entryPoint: 'pi/splitter',
            },
        ],
    },
    {
        name: 'Navigation',
        items: [
            {
                title: 'Breadcrumb',
                route: '/components/breadcrumb',
                status: 'ready',
                entryPoint: 'pi/breadcrumb',
            },
            { title: 'Dropdown', status: 'planned', entryPoint: 'pi/dropdown' },
            { title: 'Menu', status: 'planned', entryPoint: 'pi/menu' },
            {
                title: 'Pagination',
                route: '/components/pagination',
                status: 'ready',
                entryPoint: 'pi/pagination',
            },
            {
                title: 'Steps',
                route: '/components/steps',
                status: 'ready',
                entryPoint: 'pi/steps',
            },
            { title: 'Tabs', status: 'planned', entryPoint: 'pi/tabs' },
            { title: 'Anchor', status: 'planned', entryPoint: 'pi/anchor' },
            {
                title: 'PageHeader',
                route: '/components/page-header',
                status: 'ready',
                entryPoint: 'pi/page-header',
            },
        ],
    },
    {
        name: 'Data Entry',
        items: [
            {
                title: 'Input',
                route: '/components/input',
                status: 'ready',
                entryPoint: 'pi/input',
            },
            { title: 'Form', status: 'planned', entryPoint: 'pi/form' },
            {
                title: 'InputNumber',
                route: '/components/input-number',
                status: 'ready',
                entryPoint: 'pi/input-number',
            },
            {
                title: 'Checkbox',
                route: '/components/checkbox',
                status: 'ready',
                entryPoint: 'pi/checkbox',
            },
            {
                title: 'Radio',
                route: '/components/radio',
                status: 'ready',
                entryPoint: 'pi/radio',
            },
            {
                title: 'Switch',
                route: '/components/switch',
                status: 'ready',
                entryPoint: 'pi/switch',
            },
            { title: 'Select', status: 'planned', entryPoint: 'pi/select' },
            { title: 'DatePicker', status: 'planned', entryPoint: 'pi/date-picker' },
            { title: 'TimePicker', status: 'planned', entryPoint: 'pi/time-picker' },
            { title: 'Upload', status: 'planned', entryPoint: 'pi/upload' },
        ],
    },
    {
        name: 'Data Display',
        items: [
            {
                title: 'Avatar',
                route: '/components/avatar',
                status: 'ready',
                entryPoint: 'pi/avatar',
            },
            {
                title: 'Badge',
                route: '/components/badge',
                status: 'ready',
                entryPoint: 'pi/badge',
            },
            { title: 'Card', status: 'planned', entryPoint: 'pi/card' },
            { title: 'Collapse', status: 'planned', entryPoint: 'pi/collapse' },
            { title: 'Descriptions', status: 'planned', entryPoint: 'pi/descriptions' },
            {
                title: 'Empty',
                route: '/components/empty',
                status: 'ready',
                entryPoint: 'pi/empty',
            },
            { title: 'Popover', status: 'planned', entryPoint: 'pi/popover' },
            { title: 'Tooltip', status: 'planned', entryPoint: 'pi/tooltip' },
            { title: 'Segmented', status: 'planned', entryPoint: 'pi/segmented' },
            { title: 'Table', status: 'planned', entryPoint: 'pi/table' },
            {
                title: 'Tag',
                route: '/components/tag',
                status: 'ready',
                entryPoint: 'pi/tag',
            },
            { title: 'Timeline', status: 'planned', entryPoint: 'pi/timeline' },
            { title: 'Tree', status: 'planned', entryPoint: 'pi/tree' },
        ],
    },
    {
        name: 'Feedback',
        items: [
            {
                title: 'Alert',
                route: '/components/alert',
                status: 'ready',
                entryPoint: 'pi/alert',
            },
            { title: 'Drawer', status: 'planned', entryPoint: 'pi/drawer' },
            { title: 'Modal', status: 'planned', entryPoint: 'pi/modal' },
            { title: 'Message', status: 'planned', entryPoint: 'pi/message' },
            { title: 'Notification', status: 'planned', entryPoint: 'pi/notification' },
            { title: 'Popconfirm', status: 'planned', entryPoint: 'pi/popconfirm' },
            {
                title: 'Progress',
                route: '/components/progress',
                status: 'ready',
                entryPoint: 'pi/progress',
            },
            {
                title: 'Result',
                route: '/components/result',
                status: 'ready',
                entryPoint: 'pi/result',
            },
            {
                title: 'Skeleton',
                route: '/components/skeleton',
                status: 'ready',
                entryPoint: 'pi/skeleton',
            },
            {
                title: 'Spin',
                route: '/components/spin',
                status: 'ready',
                entryPoint: 'pi/spin',
            },
        ],
    },
];
