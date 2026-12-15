'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');

// Standard project Pages URL: https://owner.github.io/repository/
const repository = ''; // Custom domain: set to 'owner/repository'.
const owner = location.hostname.match(/^([\w-]+)\.github\.io$/i)?.[1];
const project = location.pathname.split('/')[1];
const repo = repository || (owner && (owner + '/' + (project && project !== 'index.html' ? project : location.hostname)));
const local = location.protocol === 'file:' || ['localhost','127.0.0.1'].includes(location.hostname);
if (repo && /^[\w.-]+\/[\w.-]+$/.test(repo)) {
  const releases = one('#releases');
  releases.href = 'https://github.com/' + repo + '/releases';
  releases.hidden = false;
}
for (const link of all('.download')) {
  if (local) {
    link.href = '../夜の郵便局 v1.0.zip';
    link.download = '夜の郵便局 v1.0.zip';
  } else if (!one('#releases').hidden) {
    link.href = one('#releases').href + '/latest/download/NightPostOffice-Windows.zip';
  } else if (link.closest('#download')) {
    link.removeAttribute('href');
    link.textContent = '配布準備中';
  }
}

const menu = one('#menu');
function setMenu(open) {
  one('nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(!one('nav').classList.contains('open'));
document.addEventListener('click',event => { if (!menu.contains(event.target)) setMenu(false); });
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && one('nav').classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const sea = one('#sea'), sound = one('#sound');
sea.volume = .65;
function setSound(on) {
  sound.querySelector('span').textContent = on ? 'ON' : 'OFF';
  sound.setAttribute('aria-pressed', String(on));
}
sea.onplaying = () => setSound(true);
sea.onpause = () => setSound(false);
sound.onclick = () => {
  if (!sea.paused) sea.pause();
  else sea.play().catch(() => setSound(false));
};

const movie = one('#movie'), film = movie.querySelector('video');
let resumeSea = false;
one('#watch').onclick = () => {
  resumeSea = !sea.paused;
  sea.pause();
  movie.showModal();
  film.currentTime = 0;
  film.play().catch(() => {});
};
movie.onclose = () => {
  film.pause();
  if (resumeSea) sea.play().catch(() => setSound(false));
};
for (const box of all('dialog')) {
  box.querySelector('.close').onclick = () => box.close();
  box.onclick = event => { if (event.target === box) box.close(); };
}

const viewer = one('#viewer'), photos = all('.photos button');
let current = 0;
function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  const source = photos[current].querySelector('img');
  const large = viewer.querySelector('img');
  large.src = source.src;
  large.alt = source.alt;
  viewer.querySelector('span').textContent = photos[current].textContent + '　' + (current + 1) + ' / ' + photos.length;
}
photos.forEach((photo,index) => photo.onclick = () => {
  showPhoto(index);
  viewer.showModal();
});
viewer.querySelector('div button').onclick = () => showPhoto(current - 1);
viewer.querySelector('div button:last-child').onclick = () => showPhoto(current + 1);
viewer.onkeydown = event => {
  if (event.key === 'ArrowRight') showPhoto(current + 1);
  if (event.key === 'ArrowLeft') showPhoto(current - 1);
};

const shift = one('.media video'), still = one('.media img'), pause = one('#motion');
let inView = false, paused = motion.matches;
function playShift() {
  if (inView && !shift.hidden && !paused && !document.hidden) shift.play().catch(() => {});
  else shift.pause();
}
function labelMotion() {
  pause.textContent = shift.paused ? '▶' : 'Ⅱ';
  pause.setAttribute('aria-label',shift.paused ? '仕分け映像を再生' : '仕分け映像を一時停止');
}
shift.onplay = shift.onpause = labelMotion;
labelMotion();
pause.onclick = () => { paused = !shift.paused; playShift(); };
new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; playShift(); }).observe(one('.media'));
const steps = all('.steps details');
steps.forEach((step,i) => {
  step.querySelector('summary').onclick = event => { if (step.open) event.preventDefault(); };
  step.ontoggle = () => {
    if (!step.open) return;
    for (const other of steps) if (other !== step) other.open = false;
    shift.hidden = pause.hidden = i !== 0;
    still.hidden = i === 0;
    if (i) {
      still.src = i === 1 ? 'assets/chart.webp' : 'assets/letter.webp';
      still.alt = i === 1 ? '海図に広がる航路' : '岬の灯台守から届いた最初の手紙';
    }
    playShift();
  };
});

// Pinpoints of reflected light, confined to the water below the moon and ferry.
const stars = one('.stars'), canvas = one('canvas'), ctx = canvas.getContext('2d');
let seed = 123;
function random() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
for(let i=0;i<95;i++){
  const star = document.createElement('i');
  const x = random()*100, y = random()*100;
  if (x < 52 && y > 33 && y < 95) continue;
  star.style.cssText = 'left:'+x+'%;top:'+y+'%;animation-delay:-'+random()*10+'s';
  if(i%11===0) star.className = 'spark';
  stars.append(star);
}
const gleams = Array.from({length:135}, (_,i) => {
  const boat = i < 30, depth = random(), range = boat ? 23 : 38 + depth*43;
  const x = Math.floor((boat ? 454 : 595) + (random()+random()-1)*range);
  return {x, y:Math.floor(275 + depth*(boat ? 22 : 58)), width:1+Math.floor(random()*(boat ? 5 : 11)),
    speed:random()*1.8+1.3, phase:random()*6.28, color:boat ? '#ffbd68' : '#e5f4ff'};
});
let ticks, visible = false;
function shimmer() {
  const t = performance.now()*.001;
  ctx.clearRect(0,0,768,512);
  for (const g of gleams) {
    const strength = Math.sin(t*g.speed + g.phase);
    if (strength < .45) continue;
    ctx.globalAlpha = (strength-.45)*.95;
    ctx.fillStyle = g.color;
    ctx.fillRect(g.x + Math.round(3*Math.cos(t*1.1 + g.phase)), g.y, Math.ceil(g.width*strength), 1);
  }
}
function updateLight(){
  clearInterval(ticks);
  if (visible && !document.hidden && !motion.matches) ticks = setInterval(shimmer,150);
}
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; updateLight(); }).observe(canvas);
document.addEventListener('visibilitychange', () => { updateLight(); playShift(); });
motion.onchange = () => { paused = motion.matches; playShift(); updateLight(); };