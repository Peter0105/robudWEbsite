/* Shared interactions. No network calls, analytics, device connection or automatic enquiry submission. */
(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const text = (ko, eng) => en ? eng : ko;
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-menu');
  const toast = document.querySelector('#site-toast');
  let toastTimer;
  const notify = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 4200);
  };
  function closeMenu(restoreFocus = false) {
    if (!toggle || !menu) return;
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', text('메뉴 열기', 'Open navigation'));
    if (restoreFocus) toggle.focus();
  }
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      if (open) return closeMenu();
      menu.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', text('메뉴 닫기', 'Close navigation'));
    });
    menu.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) closeMenu(true);
    });
    document.addEventListener('click', event => {
      if (!menu.hidden && !event.target.closest('.site-header')) closeMenu();
    });
    const media = window.matchMedia ? window.matchMedia('(min-width: 901px)') : null;
    media?.addEventListener?.('change', event => { if (event.matches) closeMenu(); });
  }
  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(value); return true; } catch (_) { /* local-file fallback below */ }
    }
    const oldFocus = document.activeElement;
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;left:-9999px;top:0;';
    document.body.appendChild(field); field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    field.remove(); oldFocus?.focus?.();
    return copied;
  }
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const ok = await copyText(button.dataset.copy);
      notify(ok ? text('이메일 주소를 복사했습니다.', 'Email address copied.') : text('복사하지 못했습니다. 이메일 주소를 직접 선택해 복사해 주세요.', 'Could not copy. Select and copy the email address directly.'));
    });
  });
  const form = document.querySelector('#inquiry-form');
  if (form) {
    const status = document.querySelector('#inquiry-status');
    const draft = () => {
      if (!form.reportValidity()) return null;
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const message = String(data.get('message') || '').trim();
      if (!name || !message) {
        status.textContent = text('이름과 문의 내용을 입력해 주세요.', 'Please enter your name and message.');
        return null;
      }
      const subject = `[ROBUD] ${data.get('type')}`;
      const body = `${text('문의 분야', 'Enquiry')}: ${data.get('type')}\n${text('이름', 'Name')}: ${name}\n${text('회사·기관', 'Organization')}: ${data.get('organization') || '—'}\n${text('회신 이메일', 'Reply email')}: ${data.get('email')}\n\n${message}`;
      return { subject, body };
    };
    form.addEventListener('submit', event => {
      event.preventDefault();
      const result = draft(); if (!result) return;
      const target = `mailto:robudofficial@robud.kr?subject=${encodeURIComponent(result.subject)}&body=${encodeURIComponent(result.body)}`;
      if (target.length > 7000) {
        status.textContent = text('초안이 길어 메일 앱에서 잘릴 수 있습니다. ‘초안 복사’ 후 이메일에 붙여넣어 주세요.', 'This draft may be too long for an email link. Use Copy draft and paste it into your email.');
        return;
      }
      const mail = document.createElement('a'); mail.href = target;
      document.body.appendChild(mail); mail.click(); mail.remove();
      status.textContent = text('메일 앱에서 초안을 확인한 뒤 직접 발송해 주세요. 사이트에서 전송한 것은 아닙니다. 메일 앱이 열리지 않으면 ‘초안 복사’를 사용하세요.', 'Review and send the draft in your email application. It has not been submitted by this site. Use Copy draft if no email app opens.');
    });
    document.querySelector('#copy-inquiry')?.addEventListener('click', async () => {
      const result = draft(); if (!result) return;
      const ok = await copyText(`${text('받는 곳','To')}: robudofficial@robud.kr\n${text('제목','Subject')}: ${result.subject}\n\n${result.body}`);
      status.textContent = ok ? text('초안을 복사했습니다. 사용하시는 메일에 붙여넣어 직접 발송해 주세요.', 'Draft copied. Paste it into your email and send it yourself.') : text('자동 복사에 실패했습니다. 입력한 내용을 직접 복사해 주세요.', 'Automatic copying failed. Please copy the entered text manually.');
    });
  }
  // Exterior-only image viewer; no hidden/private source images are referenced.
  let imageDialog;
  let photoReturnFocus;
  document.querySelectorAll('.product-photo img').forEach(image => {
    const trigger=document.createElement('button');
    trigger.type='button';trigger.className='photo-zoom';
    trigger.setAttribute('aria-label',text('제품 외관 이미지 크게 보기','Enlarge product exterior image'));
    image.before(trigger);trigger.append(image);
    trigger.addEventListener('click',()=>{
      if(!imageDialog){
        imageDialog=document.createElement('dialog');imageDialog.className='image-dialog';
        imageDialog.setAttribute('aria-label',text('제품 외관 이미지','Product exterior image'));
        const close=document.createElement('button');close.type='button';close.className='image-dialog-close';
        close.textContent=text('닫기','Close');close.addEventListener('click',()=>imageDialog.close());
        const display=document.createElement('img');display.width=1448;display.height=1086;
        const caption=document.createElement('p');caption.className='image-dialog-caption';
        imageDialog.append(close,display,caption);document.body.append(imageDialog);
        imageDialog.addEventListener('click',event=>{if(event.target===imageDialog)imageDialog.close();});
        imageDialog.addEventListener('close',()=>photoReturnFocus?.focus?.());
      }
      const display=imageDialog.querySelector('img');display.src=image.currentSrc||image.src;display.alt=image.alt;
      imageDialog.querySelector('p').textContent=text('외관 기반 AI 보정 홍보 이미지입니다. 실제 제품과 세부 차이가 있을 수 있습니다.','AI-retouched exterior promotional image. Details may differ from the actual product.');
      photoReturnFocus=trigger;
      if(typeof imageDialog.showModal==='function')imageDialog.showModal();
      else {imageDialog.setAttribute('open','');}
    });
  });
})();
