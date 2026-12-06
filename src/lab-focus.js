/** Move the live lab into a wider workspace; keep its state and event listeners. */
export function bindLabFocus(mount, title) {
  const surface = mount.closest('.simulation-surface');
  const owner = new AbortController();
  const { signal } = owner;
  const toolbar = document.createElement('div');
  toolbar.className = 'lab-focus-toolbar';
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'small-button';
  open.textContent = 'وسّع مساحة المعمل';
  open.setAttribute('aria-haspopup', 'dialog');
  toolbar.append(open);

  const dialog = document.createElement('dialog');
  dialog.className = 'lab-focus-dialog';
  dialog.dir = 'rtl';
  dialog.setAttribute('aria-label', `مساحة المعمل: ${title}`);
  const heading = document.createElement('div');
  heading.className = 'lab-focus-heading';
  const label = document.createElement('strong');
  label.textContent = title;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'small-button';
  close.textContent = 'ارجع إلى الدرس';
  close.autofocus = true;
  heading.append(label, close);
  const body = document.createElement('div');
  body.className = 'lab-focus-body';
  dialog.append(heading, body);
  surface.prepend(toolbar);
  surface.append(dialog);
  let expanded = false;
  let disposed = false;
  let anchor;
  let pageScroll;

  function restore(restoreFocus) {
    if (!expanded) return;
    expanded = false;
    anchor?.replaceWith(mount);
    document.documentElement.classList.remove('lab-focus-open');
    if (restoreFocus && !disposed && open.isConnected) {
      window.scrollTo({ ...pageScroll, behavior: 'instant' });
      open.focus({ preventScroll: true });
    }
  }

  open.addEventListener('click', () => {
    if (expanded || disposed) return;
    anchor = document.createComment('live-lab-position');
    pageScroll = { top: window.scrollY, left: window.scrollX };
    mount.before(anchor);
    body.append(mount);
    expanded = true;
    document.documentElement.classList.add('lab-focus-open');
    dialog.showModal();
    body.scrollTop = 0;
  }, { signal });
  close.addEventListener('click', () => {
    dialog.close();
    restore(true);
  }, { signal });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dialog.close();
    restore(true);
  }, { signal });
  dialog.addEventListener('close', () => restore(true), { signal });

  return () => {
    disposed = true;
    owner.abort();
    if (dialog.open) dialog.close();
    restore(false);
    dialog.remove();
    toolbar.remove();
  };
}
