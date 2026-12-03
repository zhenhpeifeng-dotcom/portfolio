const artworkSelector = 'img, .project-picture, .flight-card, .landscape-card a, .poster-morph-link, #detail-pages, .lightbox-view';
function suppressArtworkSave(event) {
  if (event.target.closest?.(artworkSelector)) event.preventDefault();
}

document.addEventListener('contextmenu', suppressArtworkSave);
document.addEventListener('dragstart', suppressArtworkSave);

const projects = [
  { title: '到店打卡 点亮门店', type: 'AIGC视觉', image: 'form', tint: '#676773', detailHeight: 26334 },
  { title: '周五嗨购放价', type: 'AIGC视觉', image: 'space', tint: '#193a73', detailHeight: 26671 },
  { title: '天猫寻山味', type: 'AIGC视觉', image: 'press', tint: '#5b7546', detailHeight: 23789 },
  { title: '天猫春夏新势力周', type: '营销视觉', image: 'signal', tint: '#212523', detailHeight: 24987 },
  { title: '天猫秋冬风潮大赏', type: '营销视觉', image: 'time', tint: '#36281d', detailHeight: 29699 },
  { title: '酷动城品牌规范', type: '品牌设计', image: 'rain', tint: '#1728ed', detailHeight: 29171 },
];

const motionCovers = [
  { image: 'motion-01', tint: '#292837', alt: '天猫黑猫和五个玩偶并排坐在夜间地铁车厢里' },
  { image: 'motion-02', tint: '#b62911', alt: '红橙色布景中，多位模特以不同方向走过镜头' },
  { image: 'motion-03', tint: '#bd855c', alt: '卡通机器人和小动物围坐在书房里学习' },
  { image: 'motion-04', tint: '#442d18', alt: '穿金色华服的模特坐在书法帘幕与剪影之间' },
  { image: 'motion-05', tint: '#161b24', alt: '仰角拍摄的四位模特走过黑色背景下的斑马线' },
  { image: 'motion-06', tint: '#506b38', alt: '山谷里的橘子摊、产地路牌和提着水果篮的天猫角色' },
];

function imageUrl(image) {
  return imageMedia[image]?.src || `assets/${image}.jpg`;
}

const grid = document.querySelector('#projects');
const flight = document.querySelector('#flight');
const dialog = document.querySelector('#project-detail');
const detailPages = document.querySelector('#detail-pages');
const detailTitle = document.querySelector('#detail-title');
const detailType = document.querySelector('#detail-type');
const closeButton = document.querySelector('#detail-close');
let activeProject = 0;
let opener;

projects.forEach((project, index) => {
  const imagePath = imageUrl(project.image);
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'project';
  card.setAttribute('aria-haspopup', 'dialog');
  card.style.setProperty('--tint', project.tint);
  card.innerHTML = `<span class="project-picture"><img src="${imagePath}" srcset="${imageMedia[project.image].srcset}" sizes="(max-width: 720px) 100vw, 50vw" alt="" loading="lazy" decoding="async"><span class="project-plus" aria-hidden="true">+</span></span><span class="project-caption"><strong>${project.title}</strong><small>${project.type}</small></span>`;
  card.addEventListener('click', () => {
    opener = card;
    showProject(index);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  grid.append(card);
});

motionCovers.forEach((cover) => {
  const tile = document.createElement('figure');
  tile.className = 'flight-card';
  tile.style.setProperty('--tint', cover.tint);
  const image = document.createElement('img');
  image.src = imageUrl(cover.image);
  image.srcset = imageMedia[cover.image].srcset;
  image.sizes = '(max-width: 720px) 100vw, 40vw';
  image.loading = 'lazy';
  image.alt = cover.alt;
  image.decoding = 'async';
  tile.append(image);
  flight.append(tile);
});

function showProject(index) {
  activeProject = (index + projects.length) % projects.length;
  const project = projects[activeProject];
  detailTitle.textContent = project.title;
  detailType.textContent = project.type;
  const pages = projectMedia[project.image].map((tile, index) => {
    const page = document.createElement('img');
    page.width = tile.width;
    page.height = tile.height;
    page.decoding = 'async';
    page.loading = index === 0 ? 'eager' : 'lazy';
    page.alt = `${project.title}项目详情，第 ${index + 1} 段`;
    page.src = tile.src;
    page.srcset = tile.srcset;
    page.sizes = '(max-width: 960px) 100vw, 1920px';
    return page;
  });
  detailPages.replaceChildren(...pages);
  dialog.scrollTop = 0;
  if (dialog.open) closeButton.focus({ preventScroll: true });
}

closeButton.addEventListener('click', () => dialog.close());
document.querySelector('#detail-prev').addEventListener('click', () => showProject(activeProject - 1));
document.querySelector('#detail-next').addEventListener('click', () => showProject(activeProject + 1));
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  detailPages.replaceChildren();
  opener?.focus({ preventScroll: true });
});
dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showProject(activeProject + (event.key === 'ArrowLeft' ? -1 : 1));
});

const opening = document.querySelector('.opening');
const stage = document.querySelector('.stage');
const hero = document.querySelector('.hero');
const heroPicture = document.querySelector('.hero-picture');
const sequence = document.querySelector('.sequence');
const sequenceType = document.querySelector('.sequence-type');
const work = document.querySelector('#work');
const about = document.querySelector('#about');
const links = [...document.querySelectorAll('nav a')];
const tiles = [...flight.children];
const motion = matchMedia('(min-width: 721px) and (min-height: 610px) and (prefers-reduced-motion: no-preference)');
const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const mix = (start, end, t) => start + (end - start) * t;
let frame = 0;

function update() {
  frame = 0;
  const marker = Math.max(100, innerHeight * .32);
  const workTop = work.getBoundingClientRect().top;
  const aboutTop = about.getBoundingClientRect().top;
  const section = aboutTop <= marker || (innerHeight + scrollY >= document.documentElement.scrollHeight - 2 && aboutTop < innerHeight * .6) ? 2 : workTop <= marker ? 1 : 0;
  links.forEach((link, index) => {
    if (index === section) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  if (!motion.matches) return;

  const width = stage.clientWidth;
  const height = flight.clientHeight;
  const distance = opening.offsetHeight - stage.clientHeight;
  const depth = clamp((stage.getBoundingClientRect().top - opening.getBoundingClientRect().top) / distance);
  const fade = ease((depth - .06) / .25);
  const settle = ease((depth - .62) / .33);
  hero.style.opacity = 1 - fade;
  hero.style.visibility = fade === 1 ? 'hidden' : 'visible';
  heroPicture.style.transform = `scale(${1 - .075 * fade}) translateY(${-26 * fade}px)`;
  sequence.style.opacity = ease((depth - .10) / .17);
  sequenceType.style.opacity = 1 - ease((depth - .5) / .31);
  sequenceType.style.transform = `translateY(${-90 * fade + 90}px)`;

  const tileWidth = tiles[0].offsetWidth;
  const horizontalGap = Math.min(22, width * .016);
  const verticalStep = Math.min(height * .39, tileWidth / 1.53 + 17);
  tiles.forEach((tile, index) => {
    const offset = index - 2.5;
    const angle = offset * .43 + (depth - .45) * 3.45;
    const swing = Math.sin(angle);
    const turn = -swing * 48;
    const x = swing * width * .53;
    const y = height * (.19 + .30 * Math.pow(Math.abs(swing), 1.7) - ease((depth - .19) / .42) * .52) + offset * height * .048;
    const z = (Math.cos(angle) - .76) * Math.min(width * .7, 780);
    const column = index % 3 - 1;
    const row = index < 3 ? -.5 : .5;
    const gridScale = Math.min(1, (height * .75 - 16) / (tileWidth / 1.53 * 2));
    tile.style.transform = `translate(-50%, -50%) translate3d(${mix(x, column * (tileWidth * gridScale + horizontalGap), settle)}px, ${mix(y, row * verticalStep, settle)}px, ${mix(z, 0, settle)}px) rotateY(${mix(turn, 0, settle)}deg) rotateZ(${mix(offset * 3.8 + swing * 13, 0, settle)}deg) scale(${mix(.87 + .19 * Math.cos(angle), gridScale, settle)})`;
    tile.style.zIndex = String(Math.round(mix(50 + z / 8, 0, settle)));
  });
}

function queueUpdate() {
  if (!frame) frame = requestAnimationFrame(update);
}

function syncMotion() {
  opening.classList.toggle('is-animated', motion.matches);
  sequence.setAttribute('aria-hidden', String(motion.matches));
  if (!motion.matches) {
    hero.removeAttribute('style');
    heroPicture.removeAttribute('style');
    sequence.removeAttribute('style');
    tiles.forEach((tile) => {
      tile.style.removeProperty('transform');
      tile.style.removeProperty('z-index');
    });
  }
  queueUpdate();
}

motion.addEventListener('change', syncMotion);
window.addEventListener('scroll', queueUpdate, { passive: true });
window.addEventListener('resize', queueUpdate);
syncMotion();

function setupTitleParticles(title) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const words = title.querySelector(':scope > span');
  const italicWords = title.querySelector('em');
  const accent = italicWords.querySelector('.period');
  const canvas = document.createElement('canvas');
  const mask = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const sampler = mask.getContext('2d', { willReadFrequently: true });
  if (!context || !sampler) return;

  canvas.className = 'title-particles';
  canvas.setAttribute('aria-hidden', 'true');
  title.append(canvas);

  let groups;
  let colors;
  let width;
  let height;
  let frame = 0;
  let startedAt;

  function baseline(element) {
    const marker = document.createElement('span');
    marker.className = 'particle-baseline';
    element.append(marker);
    const y = marker.getBoundingClientRect().top;
    marker.remove();
    return y;
  }

  function buildMask() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.ceil(bounds.width);
    height = Math.ceil(bounds.height);
    if (!width || !height) return false;

    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    mask.width = width;
    mask.height = height;

    const wordsBaseline = baseline(words) - bounds.top;
    const italicBaseline = baseline(italicWords) - bounds.top;
    const runs = [
      { node: words.firstChild, y: wordsBaseline, accent: false },
      { node: italicWords.firstChild, y: italicBaseline, accent: false },
      { node: accent.firstChild, y: italicBaseline, accent: true },
    ];
    const range = document.createRange();
    for (const run of runs) {
      const style = getComputedStyle(run.node.parentElement);
      sampler.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      sampler.fillStyle = run.accent ? '#00ff00' : '#000';
      range.setStart(run.node, run.node.length - 1);
      range.setEnd(run.node, run.node.length);
      const lastLineTop = range.getBoundingClientRect().top;
      for (let index = 0; index < run.node.length; index++) {
        range.setStart(run.node, index);
        range.setEnd(run.node, index + 1);
        const glyph = range.getBoundingClientRect();
        sampler.fillText(run.node.data[index], glyph.left - bounds.left, run.y + glyph.top - lastLineTop);
      }
    }

    groups = [[], []];
    colors = [getComputedStyle(words).color, getComputedStyle(accent).color];
    const pixels = sampler.getImageData(0, 0, width, height).data;
    const step = Math.max(1.85, Math.sqrt(width * height / 19200));
    for (let y = step / 2; y < height; y += step) {
      for (let x = step / 2; x < width; x += step) {
        const pixel = (Math.floor(y) * width + Math.floor(x)) * 4;
        if (pixels[pixel + 3] < 120) continue;

        const angle = Math.random() * Math.PI * 2;
        const distance = 14 + Math.random() * Math.min(60, height * .30);
        groups[pixels[pixel + 1] > 127 ? 1 : 0].push({
          x, y, size: step * (.73 + Math.random() * .14),
          scatterX: Math.cos(angle) * distance, scatterY: Math.sin(angle) * distance * .75,
          delay: 120 * x / width + Math.random() * 80,
        });
      }
    }
    mask.width = 0;
    return groups.some((group) => group.length);
  }

  function finish() {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('resize', finish);
    reducedMotion.removeEventListener('change', finish);
    title.classList.remove('has-particles');
    title.style.removeProperty('--title-fill');
    canvas.remove();
  }

  function draw(time) {
    startedAt ??= time;
    const age = time - startedAt;
    if (age >= 950) {
      finish();
      return;
    }
    if (age >= 760) title.style.setProperty('--title-fill', ease((age - 760) / 190));
    context.clearRect(0, 0, width, height);
    context.globalAlpha = .38 + .62 * ease(age / 650);

    groups.forEach((group, index) => {
      context.fillStyle = colors[index];
      context.beginPath();
      for (const dot of group) {
        const remaining = (1 - clamp((age - dot.delay) / 700)) ** 3;
        const x = dot.x + dot.scatterX * remaining;
        const y = dot.y + dot.scatterY * remaining;
        context.rect(x - dot.size / 2, y - dot.size / 2, dot.size, dot.size);
      }
      context.fill();
    });
    frame = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (frame) {
      if (!entry.isIntersecting) finish();
      return;
    }
    if (entry.intersectionRatio < .32) return;
    if (!buildMask()) {
      finish();
      return;
    }
    title.classList.add('has-particles');
    window.addEventListener('resize', finish);
    frame = requestAnimationFrame(draw);
  }, { threshold: [0, .32] });
  observer.observe(title);
  reducedMotion.addEventListener('change', finish);
}

document.querySelectorAll('.particle-title').forEach(setupTitleParticles);

function setupHeroVideo() {
  const video = document.querySelector('#hero-video');
  const controls = document.querySelector('#hero-video-controls');
  const button = document.querySelector('#hero-video-play');
  const soundButton = document.querySelector('#hero-video-sound');
  const icon = button.querySelector('span');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const manualPlayback = matchMedia('(max-width: 720px)').matches || navigator.connection?.saveData;
  let shouldPlay = !reducedMotion.matches && !manualPlayback;
  let inView = false;

  function syncButton() {
    button.setAttribute('aria-label', video.paused ? '播放首页视频' : '暂停首页视频');
    icon.textContent = video.paused ? '▶' : 'Ⅱ';
  }

  function syncPlayback() {
    if (shouldPlay && inView && !document.hidden) {
      if (!video.getAttribute('src')) video.src = video.dataset.src;
      video.play().catch(syncButton);
    } else {
      video.pause();
    }
  }

  video.muted = true;
  controls.hidden = false;
  button.addEventListener('click', () => {
    shouldPlay = video.paused;
    syncPlayback();
  });
  soundButton.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) {
      shouldPlay = true;
      syncPlayback();
    }
  });
  video.addEventListener('volumechange', () => {
    soundButton.textContent = video.muted ? '开启声音' : '静音';
  });
  video.addEventListener('play', syncButton);
  video.addEventListener('pause', syncButton);
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', () => {
    shouldPlay = !reducedMotion.matches && !manualPlayback;
    syncPlayback();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .2;
    syncPlayback();
  }, { threshold: .2 }).observe(video);
}

setupHeroVideo();

function setupLandscapeGallery() {
  const title = document.querySelector('#landscape-title');
  const stage = document.querySelector('#landscape-stage');
  const viewport = stage.parentElement;
  const cards = Array.from(stage.children);
  const controls = document.querySelector('.landscape-controls');
  const series = document.querySelector('#landscape-series-name');
  const position = document.querySelector('#landscape-position');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const angleBetweenCards = 360 / cards.length;
  let current = 0;
  let rotation = 0;
  let previousX;
  let horizontalTravel = 0;
  let swiped = false;

  function update() {
    stage.style.setProperty('--rotation', `${rotation}deg`);
    cards.forEach((card, index) => {
      const offset = (index - current + cards.length) % cards.length;
      const visible = Math.min(offset, cards.length - offset) <= 1;
      card.setAttribute('aria-hidden', String(!visible));
      card.querySelector('a').tabIndex = visible ? 0 : -1;
    });
    series.textContent = cards[current].dataset.series;
    position.textContent = [current + 1, cards.length].map((number) => String(number).padStart(2, '0')).join(' / ');
  }

  function turn(direction) {
    current = (current + direction + cards.length) % cards.length;
    rotation -= direction * angleBetweenCards;
    update();
  }

  function move(deltaX) {
    horizontalTravel += deltaX;
    const step = Math.min(135, Math.max(42, viewport.clientWidth * .16));
    if (Math.abs(horizontalTravel) < step) return false;

    turn(horizontalTravel < 0 ? 1 : -1);
    horizontalTravel = 0;
    return true;
  }

  function startGesture({ clientX }) {
    previousX = clientX;
    horizontalTravel = 0;
    swiped = false;
  }

  viewport.addEventListener('pointerenter', startGesture);
  viewport.addEventListener('pointerdown', startGesture);
  viewport.addEventListener('pointermove', ({ clientX, pointerType, buttons, isPrimary }) => {
    if (!isPrimary || (pointerType !== 'mouse' && buttons === 0)) return;

    const turned = move(clientX - (previousX ?? clientX));
    if (turned && pointerType !== 'mouse') swiped = true;
    previousX = clientX;
  });
  viewport.addEventListener('click', (event) => {
    if (!swiped || event.detail === 0) return;

    event.preventDefault();
    event.stopPropagation();
    swiped = false;
  }, { capture: true });
  viewport.addEventListener('wheel', ({ deltaX, deltaY, ctrlKey }) => {
    if (!ctrlKey && Math.abs(deltaX) > Math.abs(deltaY)) move(-deltaX);
  }, { passive: true });
  document.querySelector('#landscape-prev').addEventListener('click', () => turn(-1));
  document.querySelector('#landscape-next').addEventListener('click', () => turn(1));

  if (!reducedMotion.matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .55) return;

      title.classList.remove('is-waiting');
      title.classList.add('is-revealing');
      observer.disconnect();
    }, { threshold: .55 });
    title.classList.add('is-waiting');
    observer.observe(title);
  }
  cards.forEach((card, index) => card.style.setProperty('--orbit-angle', `${index * angleBetweenCards}deg`));
  update();
  viewport.classList.add('is-carousel');
  controls.hidden = false;
}

setupLandscapeGallery();

function setupImageLightbox() {
  const groups = [
    { title: '横版作品高清大图', links: [...document.querySelectorAll('.landscape-card a')] },
    { title: '海报高清原图', links: [...document.querySelectorAll('.poster-morph-link')] },
  ];
  const viewer = document.querySelector('#landscape-lightbox');
  const viewport = viewer.querySelector('.lightbox-view');
  const image = viewer.querySelector('#landscape-full-image');
  const count = viewer.querySelector('#landscape-image-count');
  const zoom = viewer.querySelector('#landscape-image-zoom');
  let links = [];
  let current = 0;
  let opener;

  function setActualSize(enabled) {
    viewport.classList.toggle('is-actual', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
  }

  function showImage(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    const embedded = link.dataset.embeddedImage;
    image.alt = link.querySelector('img').alt;
    image.removeAttribute('src');
    const name = new URL(link.href).pathname.split('/').pop().replace(/\.[^.]+$/, '');
    const media = imageMedia[name];
    image.src = embedded ? `data:image/png;base64,${document.getElementById(embedded).textContent}` : (media?.src || link.href);
    if (!embedded && media) {
      image.srcset = media.srcset;
      image.sizes = '(max-width: 720px) 100vw, 90vw';
    } else {
      image.removeAttribute('srcset');
    }
    count.textContent = `${current + 1} / ${links.length}`;
    setActualSize(false);
  }

  groups.forEach((group) => {
    group.links.forEach((link, index) => {
      link.addEventListener('auxclick', (event) => {
        if (event.button === 1) event.preventDefault();
      });
      link.addEventListener('click', (event) => {
        event.preventDefault();
        opener = link;
        links = group.links;
        viewer.setAttribute('aria-label', group.title);
        showImage(index);
        viewer.showModal();
      });
    });
  });

  viewer.querySelector('#landscape-image-prev').addEventListener('click', () => showImage(current - 1));
  viewer.querySelector('#landscape-image-next').addEventListener('click', () => showImage(current + 1));
  viewer.querySelector('#landscape-image-close').addEventListener('click', () => viewer.close());
  zoom.addEventListener('click', () => setActualSize(!viewport.classList.contains('is-actual')));
  viewer.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (viewport.classList.contains('is-actual')) return;
    event.preventDefault();
    showImage(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    image.removeAttribute('src');
    image.removeAttribute('srcset');
    opener?.focus({ preventScroll: true });
  });
}

setupImageLightbox();

function setupPosterMorph() {
  const section = document.querySelector('#poster-morph');
  const stage = section.querySelector('.poster-morph-stage');
  const curtain = section.querySelector('.poster-morph-curtain');
  const copy = section.querySelector('.poster-morph-copy');
  const cards = [...section.querySelectorAll('.poster-morph-card')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compactLayout = matchMedia('(max-width: 720px)');
  const duration = 1000;
  const posterFrameSteps = 40;
  const posterTravel = .55;
  const curtainEnd = .94;
  let animations = [];
  let copyReveal;
  let layout;
  let frame = 0;
  let progress;
  let previousTime;

  const clamp = (value) => Math.max(0, Math.min(1, value));
  const radians = (degrees) => degrees * Math.PI / 180;
  const mix = (from, to, amount) => from + (to - from) * amount;
  const ease = (value) => value * value * (3 - 2 * value);
  const referenceSlots = [
    [0, -2], [1, -2], [2, -2],
    [-1, -1], [0, -1], [1, -1], [2, -1], [3, -1],
    [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0],
    [-3, 1], [-2, 1], [-1, 1], [0, 1], [-1, 2],
  ];

  function referencePose(column, row, width, height, cardWidth, cardHeight) {
    // Project the poster grid onto the corners measured in the 1262 × 680 reference.
    // Frame the 18 tiles so the grid reaches the panel edges with the reference's crop.
    const scaleX = 1.12 * width / 1262;
    const scaleY = 1.12 * height / 680;
    const offsetX = -14 * width / 1262 - width / 2;
    const offsetY = -73 * height / 680 - height / 2;
    const [xx, xy, x0, yx, yy, y0, wx, wy] = [153, 119.15, 204.25, -26.71, 83.39, 285.99, .04402, -.09704];
    const cardColumns = .88;
    const cardRows = .90;
    const centerColumn = column + cardColumns / 2;
    const centerRow = row + cardRows / 2;
    const depth = 1 + wx * centerColumn + wy * centerRow;
    const stepX = cardColumns / (cardWidth * depth);
    const stepY = cardRows / (cardHeight * depth);
    return [
      (xx * scaleX + offsetX * wx) * stepX, (yx * scaleY + offsetY * wx) * stepX, 0, wx * stepX,
      (xy * scaleX + offsetX * wy) * stepY, (yy * scaleY + offsetY * wy) * stepY, 0, wy * stepY,
      0, 0, 1, 0,
      scaleX * (xx * centerColumn + xy * centerRow + x0) / depth + offsetX,
      scaleY * (yx * centerColumn + yy * centerRow + y0) / depth + offsetY,
      0, 1,
    ];
  }

  function compactGrid(width, height, cardWidth) {
    const columns = 3;
    const rows = Math.ceil(cards.length / columns);
    const pitch = 17;
    const roll = -5;
    const cosPitch = Math.cos(radians(pitch));
    const cosRoll = Math.cos(radians(roll));
    const sinRoll = Math.sin(radians(roll));
    const columnStep = 1.115;
    const rowStep = 1.08;
    const spanX = 1 + (columns - 1) * columnStep;
    const spanY = (1 + (rows - 1) * rowStep) * 16 / 9 * cosPitch;
    const tileWidth = Math.min(
      cardWidth,
      width * .84 / (spanX * cosRoll + spanY * Math.abs(sinRoll)),
      height * .57 / (spanY * cosRoll + spanX * Math.abs(sinRoll)),
    );
    return cards.map((_, index) => {
      const row = Math.floor(index / columns);
      const column = index % columns;
      const x = (column - (columns - 1) / 2) * tileWidth * columnStep;
      const y = (row - (rows - 1) / 2) * tileWidth * 16 / 9 * rowStep;
      const gridX = x * cosRoll - y * cosPitch * sinRoll;
      const gridY = -.153 * height + x * sinRoll + y * cosPitch * cosRoll;
      const gridZ = y * Math.sin(radians(pitch)) - tileWidth * .52;
      const pose = new DOMMatrix().translateSelf(gridX, gridY, gridZ)
        .rotateAxisAngleSelf(0, 0, 1, roll).rotateAxisAngleSelf(1, 0, 0, pitch)
        .scaleSelf(tileWidth / cardWidth).toFloat64Array();
      return { pose, entry: .035 + .34 * row / (rows - 1) + .022 * column / (columns - 1) };
    });
  }

  function ringPose(index, cardWidth, spread) {
    const angle = 129 + 360 * index / cards.length;
    const turn = 14 * spread;
    const direction = radians(angle + turn);
    const radius = cardWidth * (1.22 + .42 * spread);
    const drift = Math.sin(direction);
    const depth = Math.cos(direction);
    return new DOMMatrix().translateSelf(drift * radius, depth * radius * .34, depth * radius)
      .rotateAxisAngleSelf(0, 0, 1, 6 * drift).rotateAxisAngleSelf(0, 1, 0, (angle % 180) - 90 + turn)
      .rotateAxisAngleSelf(1, 0, 0, -6).toFloat64Array();
  }

  function pausedAnimation(element, keyframes) {
    const animation = element.animate(keyframes, { duration, fill: 'both' });
    animation.pause();
    animation.currentTime = 0;
    return animation;
  }

  function posterFrames(destination, index, cardWidth, entryLift) {
    const start = ringPose(index, cardWidth, 0);
    const spreadPose = ringPose(index, cardWidth, 1);
    const cardHeight = cardWidth * 16 / 9;
    // Sample the projective poses once so scroll updates only seek the animations.
    return Array.from({ length: posterFrameSteps + 1 }, (_, sample) => {
      const offset = sample / posterFrameSteps;
      const spread = ease(clamp(offset / .38));
      const phase = clamp((offset - destination.entry) / posterTravel);
      const ringLift = entryLift * (1 - ease(clamp(offset / .42)));
      const lift = ringLift + Math.sin(Math.PI * phase) ** 2 * cardHeight * .27;
      const weight = ease(phase);
      const pose = destination.pose.map((value, component) => mix(mix(start[component], spreadPose[component], spread), value, weight));
      return { offset, transform: `translate(-50%, -50%) translateY(${-lift}px) matrix3d(${pose.join(',')})` };
    });
  }

  function measure() {
    const compact = compactLayout.matches;
    const { width, height } = stage.getBoundingClientRect();
    const cardWidth = Math.min(width * (compact ? .195 : .126), height * (compact ? .09 : .174), 220);
    const cardHeight = cardWidth * 16 / 9;
    const entryLift = Math.min(compact ? 132 : 100, height * (compact ? .18 : .145));
    const destinations = compact ? compactGrid(width, height, cardWidth) : referenceSlots.map(([column, row]) => ({
      pose: referencePose(column, row, width, height, cardWidth, cardHeight),
      entry: .035 + .075 * (row + 2) + .006 * (column + 3),
    }));
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const stickyTop = parseFloat(getComputedStyle(stage).top);
    const lead = height * .12;
    const distance = Math.max(1, section.offsetHeight - height + lead);
    stage.style.setProperty('--morph-card-width', `${cardWidth}px`);
    animations = cards.map((card, index) => pausedAnimation(card, posterFrames(destinations[index], index, cardWidth, entryLift)));
    if (!compact) animations.push(pausedAnimation(curtain, [
      { offset: 0, transform: 'translateX(100%)' },
      { offset: .62, transform: 'translateX(100%)', easing: 'ease-in-out' },
      { offset: curtainEnd, transform: 'translateX(0)' },
      { offset: 1, transform: 'translateX(0)' },
    ]));
    const lastArrival = Math.max(...destinations.map(({ entry }) => entry + posterTravel));
    const postersSettled = Math.ceil(lastArrival * posterFrameSteps) / posterFrameSteps;
    return { start: sectionTop - stickyTop - lead, distance, compact, settledAt: Math.max(postersSettled, compact ? 0 : curtainEnd) };
  }

  function syncCopyReveal() {
    if (progress < layout.settledAt) {
      copyReveal?.cancel();
      copyReveal = undefined;
    } else if (!copyReveal) {
      copyReveal = copy.animate([
        { opacity: 0, transform: layout.compact ? 'translateY(14px)' : 'translateY(calc(-50% + 20px))' },
        { opacity: 1, transform: layout.compact ? 'translateY(0)' : 'translateY(-50%)' },
      ], { delay: 70, duration: 540, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'both' });
    }
  }

  function render(time) {
    frame = 0;
    layout ??= measure();
    const target = clamp((window.scrollY - layout.start) / layout.distance);
    const elapsed = previousTime === undefined ? 16 : Math.min(time - previousTime, 48);
    const next = progress === undefined ? target : mix(progress, target, 1 - Math.exp(-elapsed / 42));
    const smoothed = Math.abs(next - target) < .001 ? target : next;
    if (smoothed !== progress) {
      progress = smoothed;
      animations.forEach((animation) => { animation.currentTime = progress * duration; });
      syncCopyReveal();
    }
    previousTime = progress === target ? undefined : time;
    if (progress !== target) frame = requestAnimationFrame(render);
  }

  function schedule() {
    if (!reducedMotion.matches && !frame) frame = requestAnimationFrame(render);
  }

  function resize() {
    animations.forEach((animation) => animation.cancel());
    animations = [];
    copyReveal?.cancel();
    copyReveal = undefined;
    layout = undefined;
    progress = undefined;
    previousTime = undefined;
    schedule();
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    section.classList.toggle('has-motion', !reducedMotion.matches);
    resize();
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', resize);
  reducedMotion.addEventListener('change', syncMotion);
  syncMotion();
}

setupPosterMorph();
