/* A drag is confined to the grabber. Scrolling, canvas gestures, focus and
   keyboard cancellation stay with the native dialog and its contents. */
(() => {
  const dialog = document.getElementById('panel');
  const sheet = dialog.querySelector('.sheet');
  const small = matchMedia('(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const handle = document.createElement('span');
  handle.className = 'sheetGrip';
  handle.draggable = false;
  handle.setAttribute('aria-hidden', 'true');
  handle.title = document.documentElement.lang === 'en' ? 'Drag down to close' : '向下拖动关闭';

  let drag = null, frame = 0, offset = 0;
  function move(y) {
    offset = y;
    dialog.style.transform = y ? 'translate3d(0,' + y + 'px,0)' : '';
  }
  function reset() {
    cancelAnimationFrame(frame);
    drag = null;
    move(0);
  }
  function settle(dismiss, velocity = 0) {
    cancelAnimationFrame(frame);
    const finish = () => {
      if (dismiss && dialog.open) dialog.close();
      move(0);
    };
    if (reduced.matches || !dialog.open) return finish();
    const target = dismiss ? dialog.offsetHeight + 30 : 0;
    const delta = offset - target;
    const start = performance.now();
    const omega = 29;
    // Closed-form critical damping from the current position and release speed.
    function step(now) {
      const elapsed = Math.max(0, (now - start) / 1000);
      const y = target + (delta + (velocity + omega * delta) * elapsed) * Math.exp(-omega * elapsed);
      if (Math.abs(y - target) < 0.5 || elapsed > 0.46) return finish();
      move(Math.max(0, y));
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }

  handle.addEventListener('pointerdown', e => {
    if (!small.matches || !e.isPrimary || e.button !== 0 || drag) return;
    // Keep a mouse drag in WebKit from becoming a native text drag.
    e.preventDefault();
    cancelAnimationFrame(frame);
    handle.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId, x: e.clientX, y: e.clientY, initial: offset,
      active: false, samples: [[e.timeStamp, e.clientY]]
    };
  });
  function sample(e) {
    const points = drag.samples;
    points.push([e.timeStamp, e.clientY]);
    while (points.length > 1 && points[0][0] < e.timeStamp - 90) points.shift();
  }
  handle.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dy) < 8 || Math.abs(dy) <= Math.abs(e.clientX - drag.x)) return;
      drag.active = true;
    }
    sample(e);
    move(Math.max(0, drag.initial + dy));
  });
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    sample(e);
    const [time, y] = drag.samples[0];
    const v = Math.max(-2600, Math.min(2600, (e.clientY - y) * 1000 / Math.max(16, e.timeStamp - time)));
    const intentional = drag.active && e.type === 'pointerup' && e.clientY - drag.y > 20;
    drag = null;
    // A short flick can dismiss, a tap or cancelled gesture never does.
    const close = intentional && offset > 28 &&
      offset + 0.14 * v > Math.min(180, dialog.offsetHeight * 0.33);
    settle(close, intentional ? v : 0);
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    handle.addEventListener(event, release);
  }
  function mount() {
    reset();
    if (!dialog.open) return;
    const top = sheet.querySelector('.paneltop');
    if (top && !top.contains(handle)) top.prepend(handle);
    if (small.matches && !reduced.matches) {
      move(40);
      settle(false);
    }
  }
  // showPanel replaces .sheet children in place, including on deep links.
  const observer = new MutationObserver(mount);
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  observer.observe(sheet, { childList: true });
  small.addEventListener('change', reset);
  reduced.addEventListener('change', reset);
  mount();
})();
