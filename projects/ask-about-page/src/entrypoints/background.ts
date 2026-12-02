export default defineBackground(() => {
  if (import.meta.env.FIREFOX) {
    // Firefox has no chrome.sidePanel; the toolbar button toggles the sidebar instead.
    browser.action.onClicked.addListener(() => {
      (browser as any).sidebarAction.toggle().catch(console.error);
    });
  } else {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);
  }
});
