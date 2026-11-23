/* Latte Art Cafe Pallet — main.js */
(() => {
  // ---------- ヘッダー：スクロールで背景を付ける ----------
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- ハンバーガーメニュー ----------
  const btn = document.getElementById('menuBtn');
  const drawer = document.getElementById('drawer');

  const openMenu = () => {
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', 'メニューを閉じる');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    drawer.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'メニューを開く');
    document.body.style.overflow = '';
    setTimeout(() => { if (!drawer.classList.contains('is-open')) drawer.hidden = true; }, 300);
  };
  btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu()));
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') closeMenu();
  });

  // ---------- ラテアートコレクション：右から左へ流れるループ表示 ----------
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gallery = document.querySelector('.gallery');
  const items = [...gallery.querySelectorAll('.gallery__btn')]; // 元の作品（拡大表示で使用）

  const marquee = document.createElement('div');
  marquee.className = 'marquee';
  gallery.before(marquee);
  marquee.appendChild(gallery);

  if (!reduceMotion) { // 動きを控える設定なら複製せず、横スクロールのみ
    const originals = [...gallery.children];
    // 画面幅より短いと隙間が出るので、足りるまで複製（複製分は読み上げ・Tab移動の対象外）
    const oneSet = gallery.scrollWidth;
    const sets = Math.min(6, Math.max(1, Math.ceil(window.innerWidth / oneSet)));
    for (let s = 1; s < sets * 2; s++) {
      originals.forEach((li, i) => {
        const clone = li.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        const cloneBtn = clone.querySelector('.gallery__btn');
        cloneBtn.tabIndex = -1;
        cloneBtn.dataset.index = i;
        gallery.appendChild(clone);
      });
    }
    gallery.style.setProperty('--flow-dur', `${originals.length * sets * 6}s`); // 1作品あたり約6秒（数字を小さくすると速くなる）

    // スマホ：触れている間は止める
    marquee.addEventListener('touchstart', () => marquee.classList.add('is-paused'), { passive: true });
    marquee.addEventListener('touchend', () => marquee.classList.remove('is-paused'));
    marquee.addEventListener('touchcancel', () => marquee.classList.remove('is-paused'));
  }

  // ---------- ラテアート拡大表示 ----------
  const box = document.getElementById('lightbox');
  const boxImg = box.querySelector('.lightbox__img');
  const boxCap = box.querySelector('.lightbox__cap');
  let current = 0;

  const show = (i) => {
    current = (i + items.length) % items.length;
    const item = items[current];
    boxImg.src = item.dataset.full;
    boxImg.alt = item.querySelector('img').alt;
    boxCap.textContent = item.dataset.caption;
  };

  // 複製分をタップしても、対応する元の作品を開く
  gallery.querySelectorAll('.gallery__btn').forEach((btn) => btn.addEventListener('click', () => {
    show(btn.dataset.index !== undefined ? Number(btn.dataset.index) : items.indexOf(btn));
    if (typeof box.showModal === 'function') box.showModal();
    else box.setAttribute('open', '');
  }));

  const closeBox = () => (box.close ? box.close() : box.removeAttribute('open'));
  box.querySelector('.lightbox__close').addEventListener('click', closeBox);
  box.querySelector('.lightbox__prev').addEventListener('click', () => show(current - 1));
  box.querySelector('.lightbox__next').addEventListener('click', () => show(current + 1));
  box.addEventListener('click', (e) => { if (e.target === box) closeBox(); }); // 背景タップで閉じる
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // スワイプで前後へ
  let startX = null;
  box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();

/* ---------- マウスの軌跡エフェクト（Cursor Trail） ----------
   マウスを動かすと、小さなハートとミルクの粒がふわっと浮かんで消えます。
   ・マウスのあるPCだけで動作（スマホ・タブレットのタッチ操作では出ません）
   ・「視差効果を減らす」設定の人には表示しません
   ・色や数は下の COLORS / INTERVAL / MAX で調整できます */
(() => {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduceMotion) return;

  const COLORS = ['#FAC0D1', '#F2C9C2', '#E89AB0', '#EAD6BA']; // ピンク系＋ミルク色
  const INTERVAL = 40; // 何ミリ秒ごとに1つ出すか（小さいほど多い）
  const MAX = 24;      // 画面に同時に出す最大数
  let last = 0;
  let count = 0;

  document.addEventListener('mousemove', (e) => {
    const now = performance.now();
    if (now - last < INTERVAL || count >= MAX) return;
    last = now;

    const p = document.createElement('span');
    const isHeart = Math.random() < 0.45;
    p.className = 'cursor-trail' + (isHeart ? ' cursor-trail--heart' : '');
    const size = isHeart ? 12 + Math.random() * 8 : 6 + Math.random() * 6;
    p.style.left = e.clientX + 'px';
    p.style.top = e.clientY + 'px';
    p.style.width = p.style.height = size + 'px';
    p.style.setProperty('--c', COLORS[Math.floor(Math.random() * COLORS.length)]);
    p.style.setProperty('--dx', (Math.random() * 30 - 15) + 'px');
    p.style.setProperty('--dy', (-20 - Math.random() * 30) + 'px');
    p.setAttribute('aria-hidden', 'true');
    document.body.appendChild(p);
    count++;
    let gone = false;
    const done = () => { if (gone) return; gone = true; p.remove(); count--; };
    p.addEventListener('animationend', done);
    setTimeout(done, 1500); // 念のため：アニメーション終了が届かなくても必ず消す
  }, { passive: true });
})();
