import { TemplateRef } from '@angular/core';

export type PI_SPACE_DIRECTION = 'horizontal' | 'vertical';
export type PI_SPACE_PRESET_SIZE = 'sm' | 'md' | 'lg';
export type PI_SPACE_SIZE = PI_SPACE_PRESET_SIZE | number;
export type PI_SPACE_ALIGN = 'start' | 'center' | 'end' | 'baseline';
export type PI_SPACE_SPLIT = string | TemplateRef<unknown>;
