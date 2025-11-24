// js/ar.js
const ar = (function(){
  let stream = null;
  let usingCamera = false;
  let videoEl, overlayEl;

  async function init(videoElement, overlayElement){
    videoEl = videoElement;
    overlayEl = overlayElement;

    // simple drag-to-move overlay
    makeDraggable(overlayEl);

    // try to start camera automatically
    await startCamera();
  }

  async function startCamera(){
    if (usingCamera) return;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      videoEl.srcObject = stream;
      usingCamera = true;
    } catch (e) {
      // fallback: use static background
      usingCamera = false;
      console.warn('Camera not available, showing static background.');
      videoEl.poster = 'assets/placeholder-hero.jpg';
    }
  }

  async function stopCamera(){
    if (!stream) return;
    stream.getTracks().forEach(t => t.stop());
    stream = null;
    usingCamera = false;
    videoEl.srcObject = null;
  }

  async function toggleCamera(){
    if (usingCamera) await stopCamera(); else await startCamera();
  }

  async function capture(container){
    // render container to canvas via drawing video + overlay
    const rect = container.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    const ctx = canvas.getContext('2d');

    // draw video frame
    if (videoEl && usingCamera) {
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    } else {
      // draw placeholder
      const img = new Image();
      img.src = videoEl.poster || 'assets/placeholder-hero.jpg';
      await new Promise(r => img.onload = r);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }

    // draw overlay
    const ovRect = overlayEl.getBoundingClientRect();
    const cx = (ovRect.left - rect.left) * devicePixelRatio;
    const cy = (ovRect.top - rect.top) * devicePixelRatio;
    const cw = ovRect.width * devicePixelRatio;
    const ch = ovRect.height * devicePixelRatio;
    // load overlay image
    const img2 = new Image();
    img2.src = overlayEl.src;
    await new Promise(r => img2.onload = r);
    ctx.drawImage(img2, cx, cy, cw, ch);

    return await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  }

  function makeDraggable(el){
    let dragging = false;
    let startX, startY, startLeft, startTop;

    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      el.setPointerCapture(e.pointerId);
      startX = e.clientX; startY = e.clientY;
      const rect = el.getBoundingClientRect();
      startLeft = rect.left; startTop = rect.top;
      el.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      el.style.left = (startLeft + dx) + 'px';
      el.style.top = (startTop + dy) + 'px';
      el.style.transform = 'translate(0,0)'; // because we adjust absolute pos
      el.style.position = 'absolute';
    });

    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      el.releasePointerCapture && el.releasePointerCapture(e.pointerId);
      el.style.cursor = 'grab';
    });
  }

  return { init, startCamera, stopCamera, toggleCamera, capture };
})();
window.ar = ar;
