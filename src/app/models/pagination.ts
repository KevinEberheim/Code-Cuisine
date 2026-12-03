/**
 * Builds the page list: first, current with neighbours and last page, gaps as dots.
 * @param current The current page.
 * @param count The number of pages.
 * @returns Page numbers and 'dots' markers.
 */
export function pageItems(current: number, count: number): (number | 'dots')[] {
  const wanted = new Set([1, current - 1, current, current + 1, count]);
  const pages = [...wanted].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  return pages.flatMap((p, i): (number | 'dots')[] => {
    const gap = i > 0 ? p - pages[i - 1] : 1;
    if (gap > 2) return ['dots', p];
    return gap === 2 ? [p - 1, p] : [p];
  });
}