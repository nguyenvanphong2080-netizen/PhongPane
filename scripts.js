
(() => {
  // Elements
  const fnCards = Array.from(document.querySelectorAll('.fn-card'));
  const checkboxes = Array.from(document.querySelectorAll('.fn-checkbox'));
  const enableAllBtn = document.getElementById('enableAll');
  const disableAllBtn = document.getElementById('disableAll');
  const bulkToggleBtn = document.getElementById('bulkToggle');
  const logEl = document.getElementById('log');

  // sliders
  const speed = document.getElementById('speed');
  const sensitivity = document.getElementById('sensitivity');
  const buff = document.getElementById('buff');
  const speedVal = document.getElementById('speedVal');
  const sensitivityVal = document.getElementById('sensitivityVal');
  const buffVal = document.getElementById('buffVal');

  // audio
  const sndOn = document.getElementById('sndOn');
  const sndOff = document.getElementById('sndOff');

  function playOn(){ try{ sndOn.currentTime = 0; sndOn.play(); }catch(e){} }
  function playOff(){ try{ sndOff.currentTime = 0; sndOff.play(); }catch(e){} }

  // Log helper
  function appendLog(text){
    const p = document.createElement('div');
    p.textContent = `${new Date().toLocaleTimeString()} — ${text}`;
    logEl.prepend(p);
    while(logEl.children.length > 80) logEl.removeChild(logEl.lastChild);
  }

  // Toggle card active state
  function setActive(card, isActive){
    if(isActive) card.classList.add('active');
    else card.classList.remove('active');
    // sync checkbox
    const cb = card.querySelector('.fn-checkbox');
    if(cb) cb.checked = !!isActive;
  }

  // Click on card toggles
  fnCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // ignore if click on checkbox input specially handled
      const cb = card.querySelector('.fn-checkbox');
      const was = cb.checked;
      const now = !was;
      setActive(card, now);
      if(now) { playOn(); appendLog(`${cb.dataset.key} → ON`); }
      else { playOff(); appendLog(`${cb.dataset.key} → OFF`); }
    });

    // also react when checkbox changed (for accessibility)
    const cb = card.querySelector('.fn-checkbox');
    cb.addEventListener('change', (ev) => {
      setActive(card, cb.checked);
      if(cb.checked){ playOn(); appendLog(`${cb.dataset.key} → ON`); }
      else { playOff(); appendLog(`${cb.dataset.key} → OFF`); }
      ev.stopPropagation();
    });
  });

  // Bulk actions
  enableAllBtn.addEventListener('click', () => {
    fnCards.forEach(c => setActive(c, true));
    playOn(); appendLog('Bật tất cả chức năng');
  });
  disableAllBtn.addEventListener('click', () => {
    fnCards.forEach(c => setActive(c, false));
    playOff(); appendLog('Tắt tất cả chức năng');
  });

  // BulkToggle: toggle checked state of all selected (if any selected off -> turn on all, else off)
  bulkToggleBtn.addEventListener('click', () => {
    // if at least one is off -> turn all on; else turn all off
    const anyOff = checkboxes.some(cb => !cb.checked);
    fnCards.forEach(c => setActive(c, anyOff));
    if(anyOff) { playOn(); appendLog('Chế độ: Bật cùng lúc (bulk)'); }
    else { playOff(); appendLog('Chế độ: Tắt cùng lúc (bulk)'); }
  });

  // Sliders
  function updateSlider(el, display, name){
    display.textContent = el.value;
    appendLog(`${name} đặt ${el.value}`);
  }
  speed.addEventListener('input', ()=> updateSlider(speed, speedVal, 'Speed'));
  sensitivity.addEventListener('input', ()=> updateSlider(sensitivity, sensitivityVal, 'Sensitivity'));
  buff.addEventListener('input', ()=> updateSlider(buff, buffVal, 'Buff màn'));

  // --- Background 3D particles (canvas) ---
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let W = innerWidth, H = innerHeight, parts = [];

  function resize(){ W = canvas.width = innerWidth; H = canvas.height = innerHeight; initParticles(); }
  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor(){
      this.reset();
    }
    reset(){
      this.x = Math.random()*W;
      this.y = Math.random()*H;
      this.vx = (Math.random()-0.5)*0.4;
      this.vy = (Math.random()-0.5)*0.4;
      this.r = 4 + Math.random()*18;
      this.life = 80 + Math.random()*260;
      this.age = 0;
      this.h = 12 + Math.random()*40;
    }
    step(){
      this.x += this.vx; this.y += this.vy; this.age++;
      if(this.x < -50 || this.x > W+50 || this.y < -50 || this.y > H+50 || this.age > this.life) this.reset();
    }
    draw(){
      const g = ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,this.r*2.6);
      g.addColorStop(0, `hsla(${this.h},100%,60%,0.9)`);
      g.addColorStop(0.28, `hsla(${this.h+12},100%,50%,0.42)`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(this.x,this.y,this.r,0,Math.PI*2); ctx.fill();
    }
  }

  function initParticles(){
    parts = [];
    const n = Math.max(40, Math.floor((W*H)/90000));
    for(let i=0;i<n;i++) parts.push(new Particle());
  }

  function draw(){
    // background gradient
    const g = ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0, '#050309'); g.addColorStop(1, '#07060a');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

    // soft glow
    const rg = ctx.createRadialGradient(W*0.2,H*0.2,0,W*0.2,H*0.2,Math.max(W,H));
    rg.addColorStop(0, 'rgba(255,120,40,0.06)'); rg.addColorStop(0.6, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0,0,W,H);

    // particles
    ctx.globalCompositeOperation = 'lighter';
    parts.forEach(p => { p.step(); p.draw(); });
    ctx.globalCompositeOperation = 'source-over';

    requestAnimationFrame(draw);
  }
  draw();

  // initial log
  appendLog('Panel sẵn sàng — chọn tính năng (hỗ trợ chọn nhiều).');
})();