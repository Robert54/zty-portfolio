// For links that open something on the page they are on: runs `action` for a plain click, and
// leaves clicks that ask for a new tab or window to the browser.
export const onPlainClick = (action) => (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  action();
};
