document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  document.querySelectorAll('[data-booking-form]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = form.parentElement.querySelector('[data-form-status]');
      const name = (form.querySelector('[name="name"]')?.value?.trim() || 'there').replace(/[<>&]/g, '');
      if (status) {
        status.innerHTML = 'Thanks' + (name && name !== 'there' ? ', ' + name : '') + '. To request a callback, please call <a class="inline-phone-link" href="tel:+12109570672">(210) 957-0672</a> and we will schedule a time that works for you.';
        status.classList.add('visible');
        status.focus?.();
      }
    });
  });
});

document.addEventListener('DOMContentLoaded', () => {
  const fitSectionHeads = () => {
    document.querySelectorAll('.section-head').forEach(head => {
      const box = head.firstElementChild;
      if (!box || box.tagName !== 'DIV') return;
      box.style.removeProperty('width');
      if (window.innerWidth < 820 || head.closest('#faq')) return;
      if (!head.querySelector(':scope > p.lead')) return;
      const left = box.getBoundingClientRect().left;
      let right = left;
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (rect.width) right = Math.max(right, rect.right);
        }
      }
      const width = Math.ceil(right - left) + 3;
      if (width > 3 && width < box.getBoundingClientRect().width) {
        box.style.width = width + 'px';
      }
    });
  };
  fitSectionHeads();
  window.addEventListener('resize', fitSectionHeads);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSectionHeads);
});
