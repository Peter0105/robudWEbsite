/* Disclosure navigation: pointer hover, click, touch, Tab and Escape. */
(() => {
  'use strict';
  const group = document.querySelector('.product-nav');
  const trigger = group?.querySelector('.products-trigger');
  const panel = group?.querySelector('.product-panel');
  if (!group || !trigger || !panel) return;
  const mobileTrigger = document.querySelector('.mobile-products-toggle');
  const mobilePanel = document.querySelector('.mobile-product-list');
  const mobileMenu = document.querySelector('#mobile-menu');
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const desktop = window.matchMedia('(min-width: 901px)');
  let closeTimer;
  let openedByHover = false;
  const links = () => [...panel.querySelectorAll('a')];
  function setOpen(open, origin = 'explicit') {
    clearTimeout(closeTimer);
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    openedByHover = open && origin === 'hover';
  }
  function setMobile(open) {
    if (!mobileTrigger || !mobilePanel) return;
    mobilePanel.hidden = !open;
    mobileTrigger.setAttribute('aria-expanded', String(open));
  }
  group.addEventListener('pointerenter', e => {
    if (hover.matches && desktop.matches && e.pointerType !== 'touch') setOpen(true, 'hover');
  });
  group.addEventListener('pointerleave', () => {
    if (!hover.matches || group.contains(document.activeElement)) return;
    closeTimer = setTimeout(() => setOpen(false), 160);
  });
  trigger.addEventListener('click', () => {
    // The first click after hovering keeps the already-open disclosure open.
    if (openedByHover) { openedByHover = false; return; }
    setOpen(panel.hidden);
  });
  trigger.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); setOpen(true);
      const items = links();
      (event.key === 'ArrowUp' ? items.at(-1) : items[0])?.focus();
    }
  });
  panel.addEventListener('keydown', event => {
    const items = links(), position = items.indexOf(document.activeElement);
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 :
        (position + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    }
  });
  group.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!group.contains(document.activeElement)) setOpen(false);
    }, 0);
  });
  panel.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  mobileTrigger?.addEventListener('click', () => setMobile(mobilePanel.hidden));
  mobilePanel?.addEventListener('click', event => { if (event.target.closest('a')) setMobile(false); });
  document.addEventListener('click', event => {
    if (!group.contains(event.target)) setOpen(false);
    if (!event.target.closest('.site-header')) setMobile(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (!panel.hidden) { setOpen(false); trigger.focus(); }
    if (mobilePanel && !mobilePanel.hidden) setMobile(false);
  });
  desktop.addEventListener('change', () => { setOpen(false); setMobile(false); });
  // Existing mobile-menu code remains the owner of the outer menu.
  if (mobileMenu) new MutationObserver(() => {
    if (mobileMenu.hidden) setMobile(false);
  }).observe(mobileMenu, {attributes:true,attributeFilter:['hidden']});
})();
