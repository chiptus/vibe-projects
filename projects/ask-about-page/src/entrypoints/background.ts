export default defineBackground(() => {
  if (import.meta.env.FIREFOX) {
    // Firefox has no chrome.sidePanel; the toolbar button toggles the sidebar instead.
    // MV2 (WXT's Firefox default) exposes the toolbar button as `browserAction`, MV3 as `action`.
    const toolbar = (browser as any).action ?? (browser as any).browserAction;
    toolbar.onClicked.addListener(() => {
      (browser as any).sidebarAction.toggle().catch(console.error);
    });
  } else {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);
  }
});
