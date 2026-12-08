const photos = [
  [9322, 'Вид спереди в три четверти'],
  [9320, 'Кузов в профиль'],
  [9325, 'Передняя часть со стороны водителя'],
  [9329, 'Вид сзади в три четверти'],
  [9332, 'Передняя панель и центральная консоль'],
  [9331, 'Задний ряд сидений'],
  [9336, 'Открытый багажник'],
  [9333, 'Рулевое колесо и водительская дверь'],
  [9319, 'Вид со стороны пассажира'],
  [9326, 'Переднее крыло и колёса'],
  [9327, 'Задняя дверь и фаркоп'],
  [9330, 'Салон со стороны пассажира'],
  [9338, 'Нижняя часть двери крупным планом'],
  [9339, 'Корпус бокового зеркала'],
  [9321, 'Передняя часть кузова'],
  [9323, 'Решётка радиатора и передний бампер'],
  [9324, 'Капот и лобовое стекло'],
  [9328, 'Задний бампер и фаркоп'],
  [9337, 'Откидной борт багажника']
];
const gallery = document.querySelector('#gallery');
const strip = document.querySelector('#thumbs');
const viewer = document.querySelector('#viewer');
const photo = document.querySelector('#photo');
const large = document.querySelector('#large-photo');
let current = 0;
const file = (id, suffix = '') => 'assets/photos/' + id + suffix + '.webp';

photos.forEach(([id, caption], index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'thumb';
  button.setAttribute('aria-label', 'Фото ' + (index + 1) + '. ' + caption);
  const thumb = new Image();
  thumb.src = file(id, '-sm');
  thumb.alt = '';
  button.append(thumb);
  button.addEventListener('click', () => select(index));
  strip.append(button);
});

function select(index) {
  current = (index + photos.length) % photos.length;
  const [id, caption] = photos[current];
  photo.src = file(id);
  photo.alt = caption;
  photo.classList.toggle('portrait', [9323, 9324, 9328, 9331, 9336, 9337, 9339].includes(id));
  document.querySelector('#caption').textContent = caption;
  document.querySelector('#number').textContent = String(current + 1).padStart(2, '0');
  if (viewer.open) {
    large.src = file(id);
    large.alt = caption;
    document.querySelector('#large-caption').textContent = (current + 1) + ' / ' + photos.length + ' · ' + caption;
  }
  Array.from(strip.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
  const selected = strip.children[current].getBoundingClientRect();
  const bounds = strip.getBoundingClientRect();
  if (selected.left < bounds.left) strip.scrollLeft += selected.left - bounds.left - 2;
  if (selected.right > bounds.right) strip.scrollLeft += selected.right - bounds.right + 2;
}

function openViewer() {
  viewer.showModal();
  document.body.style.overflow = 'hidden';
  select(current);
}
document.querySelector('.photo-open').addEventListener('click', openViewer);
document.querySelector('.expand').addEventListener('click', openViewer);
document.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => { document.body.style.overflow = ''; });

for (const area of [gallery, viewer]) {
  area.querySelector('.prev').addEventListener('click', () => select(current - 1));
  area.querySelector('.next').addEventListener('click', () => select(current + 1));
  area.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      select(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
}
for (const area of [document.querySelector('.photo-open'), large]) {
  let start;
  let swiped = false;
  area.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
    swiped = false;
  }, {passive: true});
  area.addEventListener('touchcancel', () => { start = null; });
  area.addEventListener('touchend', event => {
    if (!start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swiped = true;
      select(current + (dx < 0 ? 1 : -1));
    }
    start = null;
  }, {passive: true});
  area.addEventListener('click', event => {
    if (swiped) {
      event.preventDefault();
      event.stopImmediatePropagation();
      swiped = false;
    }
  }, true);
}
select(0);
