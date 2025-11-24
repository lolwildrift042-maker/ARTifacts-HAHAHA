// js/scanner.js
// lightweight wrapper around html5-qrcode
const scanner = (function(){
  let h5;
  let running = false;

  async function start(container, onSuccess){
    if (running) return;
    if (!window.Html5Qrcode) throw new Error('html5-qrcode library not loaded');
    const id = 'html5qrcode';
    // create inner container
    container.innerHTML = `<div id="${id}" style="width:100%"></div>`;
    h5 = new Html5Qrcode(id);
    const config = { fps: 10, qrbox: { width: Math.min(container.clientWidth, 400), height: Math.min(300, container.clientHeight) } };
    running = true;
    await h5.start({ facingMode: "environment" }, config,
      qrText => {
        if (onSuccess) onSuccess(qrText);
      },
      err => {
        // optional error processing
      }
    );
  }

  async function stop(){
    if (!running || !h5) return;
    try {
      await h5.stop();
      running = false;
    } catch(e) {
      console.warn('Failed to stop scanner', e);
    }
  }

  return { start, stop };
})();
window.scanner = scanner;
