export type PI_FLEX_JUSTIFY =
    | 'start'
    | 'center'
    | 'end'
    | 'between'
    | 'around'
    | 'evenly'
    | 'space-between';

export type PI_FLEX_ALIGN = 'start' | 'center' | 'end' | 'stretch' | 'baseline';

export type PI_FLEX_GAP_PRESET = 'sm' | 'md' | 'lg';

export type PI_FLEX_GAP = PI_FLEX_GAP_PRESET | number;

export type PI_FLEX_WRAP = boolean | 'nowrap' | 'wrap' | 'wrap-reverse';
