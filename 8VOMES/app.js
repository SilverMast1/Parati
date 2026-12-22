(() => {
  'use strict';

  const datos = window.DATOS_8VOMES || {};
  const {
    relacion = {},
    wrapped = {},
    hitosChat = [],
    timeline = [],
    media = []
  } = datos;

  const PAGE_SIZE = 24;
  let currentFilter = 'all';
  let visibleCount = PAGE_SIZE;

  // --- Audio ---
  const audio = new Audio('musica.mp3');
  audio.loop = true;
  let isPlaying = false;

  const musicToggle = document.getElementById('music-toggle');

  function updateMusicButton() {
    if (!musicToggle) return;
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicToggle.classList.toggle('playing', isPlaying);
    musicToggle.textContent = isPlaying ? '❚❚ Música' : '▶ Música';
  }

  function tryPlayMusic() {
    audio.play()
      .then(() => {
        isPlaying = true;
        updateMusicButton();
      })
      .catch(() => {
        isPlaying = false;
        updateMusicButton();
      });
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      if (isPlaying) {
        audio.pause();
        isPlaying = false;
        updateMusicButton();
      } else {
        tryPlayMusic();
      }
    });
    updateMusicButton();
  }

  // --- Fireworks Canvas ---
  const canvas = document.getElementById('fireworks-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const particles = [];
  const COLORS = ['#f2cf8d', '#f4a6b8', '#fff4d6', '#ffd1dc', '#e8b86d'];

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawnFirework(x, y, count = 36) {
    if (!canvas) return;
    const cx = x ?? Math.random() * canvas.width;
    const cy = y ?? (Math.random() * canvas.height * 0.55 + canvas.height * 0.1);
    const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 1.2 + Math.random() * 3.4;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.014,
        radius: 1.5 + Math.random() * 2,
        color: Math.random() > 0.3 ? baseColor : COLORS[Math.floor(Math.random() * COLORS.length)]
      });
    }
  }

  function burstCelebration(bursts = 5) {
    if (!canvas) return;
    for (let i = 0; i < bursts; i++) {
      setTimeout(() => {
        spawnFirework(
          canvas.width * (0.15 + Math.random() * 0.7),
          canvas.height * (0.15 + Math.random() * 0.45),
          48
        );
      }, i * 160);
    }
  }

  function animateFireworks() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (Math.random() < 0.025) {
      spawnFirework();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.028; // gravity
      p.vx *= 0.99;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(animateFireworks);
  }

  if (canvas && ctx) {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    animateFireworks();
  }

  // --- Gate & Toast ---
  const gateScreen = document.getElementById('gate-screen');
  const enterBtn = document.getElementById('enter-btn');
  const mainContent = document.getElementById('main-content');
  const toastBtn = document.getElementById('toast-btn');

  if (enterBtn) {
    enterBtn.addEventListener('click', () => {
      if (gateScreen) {
        gateScreen.classList.add('is-hidden');
        gateScreen.style.display = 'none';
      }
      if (mainContent) {
        mainContent.classList.remove('is-hidden');
        mainContent.hidden = false;
      }
      burstCelebration(6);
      tryPlayMusic();
    });
  }

  if (toastBtn) {
    toastBtn.addEventListener('click', () => {
      burstCelebration(7);
    });
  }

  // --- Days Counter ---
  const daysCounterEl = document.getElementById('days-counter');
  if (daysCounterEl && relacion.fechaInicio) {
    const start = new Date(relacion.fechaInicio);
    const now = new Date();
    const diffMs = Math.max(0, now - start);
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    daysCounterEl.textContent = `${days.toLocaleString('es-MX')} días juntos`;
  }

  // --- Wrapped Grid ---
  const wrappedGrid = document.getElementById('wrapped-grid');
  if (wrappedGrid && wrapped.totalMensajes !== undefined) {
    const total = wrapped.totalMensajes || 1;
    const gabrielPct = Math.round(((wrapped.gabrielMensajes || 0) / total) * 100);
    const alexaPct = 100 - gabrielPct;

    const topEmojisHtml = (wrapped.topEmojis || [])
      .map((item) => `<span class="emoji-pill">${item.emoji} <small>${item.count.toLocaleString('es-MX')}</small></span>`)
      .join('');

    wrappedGrid.innerHTML = `
      <article class="wrapped-card wrapped-card--wide">
        <span class="wrapped-label">Mensajes intercambiados</span>
        <strong class="wrapped-value">${wrapped.totalMensajes.toLocaleString('es-MX')}</strong>
        <div class="wrapped-bar" aria-label="Comparativa Gabriel vs Alexa">
          <div class="wrapped-bar__gabriel" style="width: ${gabrielPct}%"></div>
          <div class="wrapped-bar__alexa" style="width: ${alexaPct}%"></div>
        </div>
        <div class="wrapped-legend">
          <span>${relacion.nombre1 || 'Gabriel'}: ${(wrapped.gabrielMensajes || 0).toLocaleString('es-MX')} (${gabrielPct}%)</span>
          <span>${relacion.nombre2 || 'Alexa'}: ${(wrapped.alexaMensajes || 0).toLocaleString('es-MX')} (${alexaPct}%)</span>
        </div>
      </article>
      <article class="wrapped-card">
        <span class="wrapped-label">Veces que nos dijimos «Te amo»</span>
        <strong class="wrapped-value">${(wrapped.teAmoTotal || 0).toLocaleString('es-MX')}</strong>
        <p class="wrapped-sub">${relacion.nombre1 || 'Gabriel'}: ${wrapped.teAmoGabriel || 0} · ${relacion.nombre2 || 'Alexa'}: ${wrapped.teAmoAlexa || 0}</p>
      </article>
      <article class="wrapped-card">
        <span class="wrapped-label">Veces que nos dijimos «Te quiero»</span>
        <strong class="wrapped-value">${(wrapped.teQuieroTotal || 0).toLocaleString('es-MX')}</strong>
        <p class="wrapped-sub">${relacion.nombre2 || 'Alexa'}: ${wrapped.teQuieroAlexa || 0} · ${relacion.nombre1 || 'Gabriel'}: ${wrapped.teQuieroGabriel || 0}</p>
      </article>
      <article class="wrapped-card">
        <span class="wrapped-label">Día más activo</span>
        <strong class="wrapped-value">${(wrapped.diaMasActivo?.cantidad || 0).toLocaleString('es-MX')} msgs</strong>
        <p class="wrapped-sub">${wrapped.diaMasActivo?.fecha || ''}</p>
      </article>
      <article class="wrapped-card">
        <span class="wrapped-label">Mes más activo</span>
        <strong class="wrapped-value">${(wrapped.mesMasActivo?.cantidad || 0).toLocaleString('es-MX')} msgs</strong>
        <p class="wrapped-sub">${wrapped.mesMasActivo?.mes || ''}</p>
      </article>
      <article class="wrapped-card">
        <span class="wrapped-label">Stickers enviados</span>
        <strong class="wrapped-value">${(wrapped.stickers || 0).toLocaleString('es-MX')}</strong>
        <p class="wrapped-sub">Puro cariño en cada chat</p>
      </article>
      <article class="wrapped-card wrapped-card--wide">
        <span class="wrapped-label">Nuestros emojis favoritos</span>
        <div class="emoji-list">${topEmojisHtml}</div>
      </article>
    `;
  }

  // --- Milestones Grid ---
  const milestonesGrid = document.getElementById('milestones-grid');
  if (milestonesGrid && Array.isArray(hitosChat)) {
    milestonesGrid.innerHTML = hitosChat
      .map((hito) => `
        <article class="milestone-card">
          <div class="milestone-header">
            <span class="milestone-title">${hito.titulo}</span>
            <time class="milestone-date">${hito.fecha}</time>
          </div>
          <div class="chat-bubble">
            <span class="chat-author">${hito.autor}</span>
            <p class="chat-text">${hito.mensaje}</p>
          </div>
          <p class="milestone-context">${hito.contexto}</p>
        </article>
      `)
      .join('');
  }

  // --- Timeline Grid ---
  const timelineGrid = document.getElementById('timeline-grid');
  if (timelineGrid && Array.isArray(timeline)) {
    timelineGrid.innerHTML = timeline
      .map((item) => {
        const unlocked = Boolean(item.desbloqueado);
        return `
          <article class="timeline-card ${unlocked ? 'is-unlocked' : 'is-locked'}">
            <div class="timeline-badge">Mes ${item.mes}</div>
            <h3 class="timeline-title">${item.titulo}</h3>
            <p class="timeline-desc">${unlocked ? item.descripcion : '🔒 Próximamente en nuestro nuevo año'}</p>
          </article>
        `;
      })
      .join('');
  }

  // --- Gallery & Lightbox ---
  const galleryFilters = document.getElementById('gallery-filters');
  const galleryGrid = document.getElementById('gallery-grid');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const galleryEmpty = document.getElementById('gallery-empty');

  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxMedia = document.getElementById('lightbox-media');
  const lightboxCaption = document.getElementById('lightbox-caption');

  function getFilteredMedia() {
    if (currentFilter === 'all') return media;
    if (currentFilter === 'image' || currentFilter === 'video') {
      return media.filter((item) => item.type === currentFilter);
    }
    if (currentFilter.startsWith('month-')) {
      const m = Number(currentFilter.replace('month-', ''));
      return media.filter((item) => Number(item.month) === m);
    }
    return media;
  }

  function openLightbox(item) {
    if (!lightboxModal || !lightboxMedia) return;
    lightboxMedia.innerHTML = '';

    if (item.type === 'video') {
      const video = document.createElement('video');
      video.src = item.src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      lightboxMedia.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.caption || 'Recuerdo';
      lightboxMedia.appendChild(img);
    }

    if (lightboxCaption) {
      lightboxCaption.textContent = item.caption || '';
    }

    lightboxModal.classList.remove('is-hidden');
    lightboxModal.hidden = false;
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    if (lightboxMedia) {
      const video = lightboxMedia.querySelector('video');
      if (video) video.pause();
      lightboxMedia.innerHTML = '';
    }
    lightboxModal.classList.add('is-hidden');
    lightboxModal.hidden = true;
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  function renderGallery() {
    if (!galleryGrid) return;
    const filtered = getFilteredMedia();

    if (filtered.length === 0) {
      galleryGrid.innerHTML = '';
      if (galleryEmpty) {
        galleryEmpty.classList.remove('is-hidden');
        galleryEmpty.hidden = false;
      }
      if (loadMoreBtn) {
        loadMoreBtn.classList.add('is-hidden');
        loadMoreBtn.hidden = true;
      }
      return;
    }

    if (galleryEmpty) {
      galleryEmpty.classList.add('is-hidden');
      galleryEmpty.hidden = true;
    }

    const slice = filtered.slice(0, visibleCount);
    galleryGrid.innerHTML = '';

    slice.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-item';
      card.setAttribute('aria-label', item.caption || 'Ver recuerdo');

      if (item.type === 'video') {
        card.innerHTML = `
          <video src="${item.src}" muted playsinline preload="metadata"></video>
          <span class="video-badge">▶ Video</span>
        `;
      } else {
        card.innerHTML = `<img src="${item.src}" alt="${item.caption || 'Recuerdo'}" loading="lazy" />`;
      }

      card.addEventListener('click', () => openLightbox(item));
      galleryGrid.appendChild(card);
    });

    if (loadMoreBtn) {
      const hasMore = visibleCount < filtered.length;
      loadMoreBtn.classList.toggle('is-hidden', !hasMore);
      loadMoreBtn.hidden = !hasMore;
    }
  }

  function renderFilters() {
    if (!galleryFilters) return;
    const buttons = [
      { key: 'all', label: 'Todos' },
      { key: 'image', label: 'Fotos' },
      { key: 'video', label: 'Videos' },
      ...Array.from({ length: 8 }, (_, idx) => ({
        key: `month-${idx + 1}`,
        label: `Mes ${idx + 1}`
      }))
    ];

    galleryFilters.innerHTML = '';
    buttons.forEach((btn) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `filter-btn ${currentFilter === btn.key ? 'active' : ''}`;
      el.textContent = btn.label;
      el.addEventListener('click', () => {
        currentFilter = btn.key;
        visibleCount = PAGE_SIZE;
        renderFilters();
        renderGallery();
      });
      galleryFilters.appendChild(el);
    });
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      visibleCount += PAGE_SIZE;
      renderGallery();
    });
  }

  renderFilters();
  renderGallery();
})();
