export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/** True when a class string already positions the element itself (so a component should not add `relative`). */
export const isPositioned = (className?: string): boolean => /(^|\s)(absolute|fixed|sticky|relative)(\s|$)/.test(className ?? '')
