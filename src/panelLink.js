// Ctrl/Cmd/Shift-click still opens the real page in a new tab or window.
export const opensInPlace = (event) => !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);

// What Panel needs to show an object's page.
export const panelFor = (element, event) => ({
  objectId: element.id,
  page: element.href.replace('.html', ''),
  byPointer: event?.detail > 0,
});
