/**
 * Open a link that has to be fetched first (signed file URLs) in a new tab.
 * The tab is opened before the request, so pop-up blockers allow it.
 */
export const openInNewTab = async (getUrl: () => Promise<string>) => {
  const tab = window.open('', '_blank');
  try {
    const url = await getUrl();
    if (tab) tab.location.href = url;
    else window.location.href = url;
  } catch (e) {
    tab?.close();
    throw e;
  }
};
