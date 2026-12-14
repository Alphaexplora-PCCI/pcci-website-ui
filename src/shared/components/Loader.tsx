import { PageSkeleton } from './Skeleton';

/**
 * While a page's code or data loads: a skeleton of the page (header band and
 * body shapes), not a spinner, so the layout is there before the content.
 */
export const Loader = ({ header = true }: { header?: boolean }) => <PageSkeleton header={header} />;
