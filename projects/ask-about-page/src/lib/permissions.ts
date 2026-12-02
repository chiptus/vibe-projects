/**
 * Ensures we may read the active tab and returns its id.
 *
 * `permissions.request` only works inside a user gesture, so this must be the
 * first thing the click handler awaits (only the fast `tabs.query` precedes it).
 */
export async function ensureActiveTabAccess(): Promise<number> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error('No active tab found.');
  if (!tab.url || !/^https?:/.test(tab.url)) throw new Error('This page cannot be read.');

  const origins = [`${new URL(tab.url).origin}/*`];
  const granted =
    (await browser.permissions.contains({ origins })) || (await browser.permissions.request({ origins }));
  if (!granted) throw new Error('Permission to read this page was denied.');
  return tab.id;
}
