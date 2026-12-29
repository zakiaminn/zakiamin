import { clsx } from 'clsx';

/** Joins class names. When two set the same property, the stylesheet's order decides, not the order here. */
export function cn(...inputs) {
  return clsx(inputs);
}
