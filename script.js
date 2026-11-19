(() => {
  const cfg = window.birthdayConfig || {};
  const person = cfg.birthdayPerson || 'Soundarya';
  const sender = cfg.senderName || 'Someone who cares ♥';
  const byId = id => document.getElementById(id);
  ['heroName','letterName','closingName'].forEach(id => { if (byId(id)) byId(id).textContent = person; });
  byId('senderName').textContent = sender;
  if (cfg.letterMessage) byId('letterMessage').textContent = cfg.letterMessage;

  // Reveal sections as they enter the viewport.
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  function confetti(amount = 90) {
    const layer = byId('confetti-layer');
    const colors = ['#ed8db1','#f5cf72','#bba7ed','#93cce7','#a4d5bb','#f3a18e','#ffffff'];
    for (let i = 0; i < amount; i++) {
      const piece = document.createElement('i'); piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`; piece.style.background = colors[Math.floor(Math.random()*colors.length)];
      piece.style.setProperty('--duration', `${1.7 + Math.random()*2.3}s`); piece.style.setProperty('--drift', `${Math.random()*220-110}px`);
      piece.style.animationDelay = `${Math.random()*.45}s`; piece.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
      layer.appendChild(piece); setTimeout(() => piece.remove(), 4800);
    }
  }

  // Scratch-to-reveal photo memories (mouse, touch, and stylus).
  document.querySelectorAll('.scratch-frame').forEach((frame, cardIndex) => {
    const canvas = frame.querySelector('.scratch-layer');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let scratching = false, finished = false, lastCheck = 0;

    function paintCover() {
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width, h = rect.height;
      const gradient = ctx.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, '#f8d9e6'); gradient.addColorStop(.48, '#f0c6d9'); gradient.addColorStop(1, '#e8dffb');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.globalAlpha = .23; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
      for (let x = -h; x < w + h; x += 13) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + h, h); ctx.stroke(); }
      ctx.restore();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#a65f83'; ctx.font = '26px Georgia, serif'; ctx.fillText('♡', w / 2, h / 2 - 28);
      ctx.fillStyle = '#8f5b78'; ctx.font = '600 12px Arial, sans-serif'; ctx.fillText('SCRATCH TO REVEAL', w / 2, h / 2 + 5);
      ctx.fillStyle = '#9e7590'; ctx.font = '11px Arial, sans-serif'; ctx.fillText('a little memory is waiting ✨', w / 2, h / 2 + 27);
      ctx.globalCompositeOperation = 'destination-out';
    }

    function pointFromEvent(event) {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }
    function scratchAt(event) {
      const point = pointFromEvent(event);
      ctx.beginPath(); ctx.arc(point.x, point.y, Math.max(19, canvas.clientWidth * .065), 0, Math.PI * 2); ctx.fill();
    }
    function revealAll() {
      if (finished) return;
      finished = true; scratching = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame.classList.add('is-revealed');
      canvas.setAttribute('aria-label', `Photo ${cardIndex + 1} revealed`);
      confetti(24);
    }
    function checkProgress() {
      if (finished || !canvas.width || !canvas.height) return;
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0, total = 0;
      const stride = 8 * 4;
      for (let i = 3; i < pixels.length; i += stride) { total++; if (pixels[i] < 80) transparent++; }
      if (total && transparent / total > .42) revealAll();
    }

    paintCover();
    canvas.addEventListener('pointerdown', event => {
      if (finished) return; scratching = true; canvas.setPointerCapture(event.pointerId);
      scratchAt(event); event.preventDefault();
    });
    canvas.addEventListener('pointermove', event => {
      if (!scratching || finished) return;
      const point = pointFromEvent(event);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(38, canvas.clientWidth * .13);
      ctx.beginPath(); ctx.moveTo(point.x, point.y); ctx.lineTo(point.x + .1, point.y + .1); ctx.stroke();
      scratchAt(event);
      const now = performance.now();
      if (now - lastCheck > 350) { lastCheck = now; checkProgress(); }
      event.preventDefault();
    });
    const stopScratching = () => { if (!scratching) return; scratching = false; checkProgress(); };
    canvas.addEventListener('pointerup', stopScratching);
    canvas.addEventListener('pointercancel', stopScratching);
    canvas.addEventListener('lostpointercapture', stopScratching);
  });

  // Letter interaction.
  const envelope = byId('envelope'), letterButton = byId('letterButton');
  function toggleLetter() {
    const open = envelope.classList.toggle('open');
    letterButton.innerHTML = open ? 'Close your letter <span>♡</span>' : 'Open your letter <span>♡</span>';
    if (open) confetti(18);
  }
  letterButton.addEventListener('click', toggleLetter);
  envelope.addEventListener('click', e => { if (e.target.closest('button')) return; if (!envelope.classList.contains('open')) toggleLetter(); });

  // Candle wish interaction.
  byId('blowButton').addEventListener('click', () => {
    byId('miniFlame').classList.add('out'); byId('heroFlame').style.opacity = '.15';
    byId('wishMessage').textContent = 'Wish sent into the universe. ✨';
    byId('blowButton').hidden = true; byId('relightButton').hidden = false; confetti(55);
  });
  byId('relightButton').addEventListener('click', () => {
    byId('miniFlame').classList.remove('out'); byId('heroFlame').style.opacity = '1';
    byId('wishMessage').textContent = 'Your wish is waiting…'; byId('blowButton').hidden = false; byId('relightButton').hidden = true;
  });

  // Pop balloons and reveal their individual messages.
  const balloons = [...document.querySelectorAll('.balloon')]; let popped = 0;
  balloons.forEach(balloon => balloon.addEventListener('click', () => {
    if (balloon.classList.contains('popped')) return;
    const wish = balloon.dataset.wish; balloon.classList.add('popped'); balloon.setAttribute('aria-label', `Wish: ${wish}`);
    byId('balloonFinal').textContent = wish; popped++; byId('balloonCount').textContent = popped;
    if (popped === balloons.length) { byId('balloonFinal').textContent = 'Every wish is yours. Happy birthday! ♥'; confetti(110); }
  }));

  byId('celebrateButton').addEventListener('click', () => { confetti(130); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // Optional soft, synthesized melody — no external audio file needed.
  let audioContext = null, melodyTimer = null, musicPlaying = false, noteIndex = 0;
  const notes = [523.25,659.25,783.99,659.25,587.33,698.46,783.99,1046.5];
  function playNote() {
    if (!audioContext || !musicPlaying) return;
    const now = audioContext.currentTime, osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = 'sine'; osc.frequency.value = notes[noteIndex % notes.length];
    gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.045, now + .04); gain.gain.exponentialRampToValueAtTime(.0001, now + .42);
    osc.connect(gain); gain.connect(audioContext.destination); osc.start(now); osc.stop(now + .45); noteIndex++;
  }
  byId('musicToggle').addEventListener('click', async () => {
    if (!audioContext) { const AudioCtx = window.AudioContext || window.webkitAudioContext; if (!AudioCtx) { byId('musicLabel').textContent = 'Music unavailable'; return; } audioContext = new AudioCtx(); }
    if (audioContext.state === 'suspended') await audioContext.resume();
    musicPlaying = !musicPlaying;
    if (musicPlaying) { playNote(); melodyTimer = setInterval(playNote, 520); byId('musicLabel').textContent = 'Pause music'; byId('musicToggle').setAttribute('aria-label','Pause soft music'); }
    else { clearInterval(melodyTimer); byId('musicLabel').textContent = 'Play music'; byId('musicToggle').setAttribute('aria-label','Play soft music'); }
  });
})();
