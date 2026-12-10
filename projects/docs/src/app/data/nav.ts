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
                title: 'Icon',
                subtitle: 'SVG Sprite',
                route: '/components/icon',
                status: 'ready',
                entryPoint: 'pi/icon',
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
                title: 'Float Button',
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
            {
                title: 'Dropdown',
                route: '/components/dropdown',
                status: 'ready',
                entryPoint: 'pi/dropdown',
            },
            {
                title: 'Menu',
                route: '/components/menu',
                status: 'ready',
                entryPoint: 'pi/menu',
            },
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
            {
                title: 'Tabs',
                route: '/components/tabs',
                status: 'ready',
                entryPoint: 'pi/tabs',
            },
            {
                title: 'Anchor',
                route: '/components/anchor',
                status: 'ready',
                entryPoint: 'pi/anchor',
            },
            {
                title: 'Page Header',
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
            {
                title: 'Textarea',
                route: '/components/textarea',
                status: 'ready',
                entryPoint: 'pi/textarea',
            },
            {
                title: 'Editor',
                route: '/components/editor',
                status: 'ready',
                entryPoint: 'pi/editor',
            },
            {
                title: 'Form',
                route: '/components/form',
                status: 'ready',
                entryPoint: 'pi/form',
            },
            {
                title: 'Input Number',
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
            {
                title: 'Select',
                route: '/components/select',
                status: 'ready',
                entryPoint: 'pi/select',
            },
            {
                title: 'Date Picker',
                route: '/components/date-picker',
                status: 'ready',
                entryPoint: 'pi/date-picker',
            },
            {
                title: 'Time Picker',
                route: '/components/time-picker',
                status: 'ready',
                entryPoint: 'pi/time-picker',
            },
            {
                title: 'Upload',
                route: '/components/upload',
                status: 'ready',
                entryPoint: 'pi/upload',
            },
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
            {
                title: 'Card',
                route: '/components/card',
                status: 'ready',
                entryPoint: 'pi/card',
            },
            {
                title: 'Collapse',
                route: '/components/collapse',
                status: 'ready',
                entryPoint: 'pi/collapse',
            },
            {
                title: 'Descriptions',
                route: '/components/descriptions',
                status: 'ready',
                entryPoint: 'pi/descriptions',
            },
            {
                title: 'Empty',
                route: '/components/empty',
                status: 'ready',
                entryPoint: 'pi/empty',
            },
            {
                title: 'Popover',
                route: '/components/popover',
                status: 'ready',
                entryPoint: 'pi/popover',
            },
            {
                title: 'Tooltip',
                route: '/components/tooltip',
                status: 'ready',
                entryPoint: 'pi/tooltip',
            },
            {
                title: 'Segmented',
                route: '/components/segmented',
                status: 'ready',
                entryPoint: 'pi/segmented',
            },
            {
                title: 'Table',
                route: '/components/table',
                status: 'ready',
                entryPoint: 'pi/table',
            },
            {
                title: 'Tag',
                route: '/components/tag',
                status: 'ready',
                entryPoint: 'pi/tag',
            },
            {
                title: 'Timeline',
                route: '/components/timeline',
                status: 'ready',
                entryPoint: 'pi/timeline',
            },
            {
                title: 'Tree',
                route: '/components/tree',
                status: 'ready',
                entryPoint: 'pi/tree',
            },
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
            {
                title: 'Drawer',
                route: '/components/drawer',
                status: 'ready',
                entryPoint: 'pi/drawer',
            },
            {
                title: 'Modal',
                route: '/components/modal',
                status: 'ready',
                entryPoint: 'pi/modal',
            },
            {
                title: 'Message',
                route: '/components/message',
                status: 'ready',
                entryPoint: 'pi/message',
            },
            {
                title: 'Notification',
                route: '/components/notification',
                status: 'ready',
                entryPoint: 'pi/notification',
            },
            {
                title: 'Popconfirm',
                route: '/components/popconfirm',
                status: 'ready',
                entryPoint: 'pi/popconfirm',
            },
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
