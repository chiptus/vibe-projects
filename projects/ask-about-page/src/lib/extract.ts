import type { PageContent } from './jev';
import { requestActiveTabAccess } from './permissions';

interface Waiter {
  promise: Promise<PageContent>;
  cancel: () => void;
}

/** Waits for the extractor running in `tabId`; messages from other tabs are ignored. */
function waitForExtraction(tabId: number, timeoutMs = 5000): Waiter {
  let cancel = () => {};
  const promise = new Promise<PageContent>((resolve, reject) => {
    const timer = setTimeout(() => finish(() => reject(new Error('Timed out reading the page content.'))), timeoutMs);

    function finish(settle: () => void) {
      clearTimeout(timer);
      browser.runtime.onMessage.removeListener(listener);
      settle();
    }

    function listener(message: any, sender: { tab?: { id?: number } }) {
      if (sender.tab?.id !== tabId) return;
      if (message?.type === 'page-extracted') {
        finish(() => resolve(message.payload as PageContent));
      } else if (message?.type === 'page-extracted-error') {
        finish(() => reject(new Error(message.payload)));
      }
    }

    browser.runtime.onMessage.addListener(listener);
    cancel = () => finish(() => reject(new Error('Cancelled.')));
  });
  // Observed immediately so a cancelled/timed-out waiter never becomes an unhandled rejection.
  promise.catch(() => {});
  return { promise, cancel };
}

/** Call directly from a click handler, before any `await`: the permission prompt needs the user gesture. */
export async function extractActiveTabContent(): Promise<PageContent> {
  const { id: tabId } = await requestActiveTabAccess();
  const waiter = waitForExtraction(tabId);
  try {
    await browser.scripting.executeScript({ target: { tabId }, files: ['/extractor.js'] });
  } catch (error) {
    waiter.cancel();
    throw error instanceof Error ? error : new Error(String(error));
  }
  return waiter.promise;
}
