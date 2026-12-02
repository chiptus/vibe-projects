import type { PageContent } from './jev';
import { ensureActiveTabAccess } from './permissions';

function waitForExtraction(timeoutMs = 5000): Promise<PageContent> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      browser.runtime.onMessage.removeListener(listener);
      reject(new Error('Timed out reading the page content.'));
    }, timeoutMs);

    function listener(message: any) {
      if (message?.type === 'page-extracted') {
        clearTimeout(timer);
        browser.runtime.onMessage.removeListener(listener);
        resolve(message.payload as PageContent);
      } else if (message?.type === 'page-extracted-error') {
        clearTimeout(timer);
        browser.runtime.onMessage.removeListener(listener);
        reject(new Error(message.payload));
      }
    }

    browser.runtime.onMessage.addListener(listener);
  });
}

/** Call directly from a click handler: the permission prompt needs the user gesture. */
export async function extractActiveTabContent(): Promise<PageContent> {
  const tabId = await ensureActiveTabAccess();
  const extraction = waitForExtraction();
  await browser.scripting.executeScript({ target: { tabId }, files: ['/extractor.js'] });
  return extraction;
}
