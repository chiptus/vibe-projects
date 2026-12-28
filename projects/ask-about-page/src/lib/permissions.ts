// `permissions.request` only works inside a user gesture, and Firefox loses the
// gesture across any `await`. So the active tab is tracked in the background of
// the panel (`trackActiveTab`), letting a click handler call
// `requestActiveTabAccess` synchronously, with no tab lookup before it.

export interface ActiveTab {
  id: number;
  url: string;
}

let activeTab: ActiveTab | null = null;

async function refresh(): Promise<void> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  activeTab = tab?.id !== undefined && tab.url ? { id: tab.id, url: tab.url } : null;
}

/** Keeps the cached active tab fresh. Returns a function that stops tracking. */
export function trackActiveTab(): () => void {
  const onChange = () => void refresh().catch(console.error);
  browser.tabs.onActivated.addListener(onChange);
  browser.tabs.onUpdated.addListener(onChange);
  browser.windows.onFocusChanged.addListener(onChange);
  onChange();
  return () => {
    browser.tabs.onActivated.removeListener(onChange);
    browser.tabs.onUpdated.removeListener(onChange);
    browser.windows.onFocusChanged.removeListener(onChange);
  };
}

/** Match pattern for the page's host. Firefox rejects ports in patterns, so only protocol + hostname are used. */
export function originPattern(url: string): string {
  const { protocol, hostname } = new URL(url);
  return `${protocol}//${hostname}/*`;
}

/**
 * Asks for permission to read the cached active tab. Its first statement calls
 * `permissions.request` synchronously, so call this from a click handler before
 * any `await`. Resolves immediately (no prompt) if access is already granted.
 */
export function requestActiveTabAccess(): Promise<ActiveTab> {
  const tab = activeTab;
  if (!tab || !/^https?:/.test(tab.url)) {
    return Promise.reject(new Error('This page cannot be read. Open a web page and try again.'));
  }
  return browser.permissions.request({ origins: [originPattern(tab.url)] }).then((granted) => {
    if (!granted) throw new Error('Permission to read this page was denied.');
    return tab;
  });
}
