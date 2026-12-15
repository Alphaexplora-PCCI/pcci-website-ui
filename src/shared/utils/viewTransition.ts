import type { MouseEvent } from 'react';

/**
 * Poster morph: on click, give the card's visible photo a view-transition
 * name, so it grows into the page's header photo (which carries the same
 * name). Browsers without view transitions just navigate.
 */
export const markCover = (e: MouseEvent<HTMLElement>, name: string) => {
  const covers = e.currentTarget.querySelectorAll<HTMLElement>('[data-cover]');
  const visible = [...covers].find((c) => c.offsetParent !== null);
  if (visible) visible.style.viewTransitionName = name;
};
