/* =========================================================
   3Dラテアートカフェ pallet — main.js
   JSが無くてもページは全部読める。JSは「見え方を少し良くする」ためだけに使う
   ========================================================= */
(() => {
  document.documentElement.classList.add('js'); // JSが動くときだけフェードインを有効にする

  // ---------- 1. PC：スクロールしたら固定ナビに影を付ける ----------
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- 2. 写真・メニューが画面に入ったら、ふわっと表示 ----------
  const fadeItems = document.querySelectorAll('.fade-in');
  const fadeObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // 一度表示したら監視をやめる
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  fadeItems.forEach((el) => fadeObserver.observe(el));

  // ---------- 3. 今見ているセクションのナビに下線を付ける ----------
  const navLinks = document.querySelectorAll('.nav__list a');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => {
        a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' }); // 画面の真ん中あたりに来たセクションを「今」とする
  document.querySelectorAll('section[id]').forEach((s) => sectionObserver.observe(s));
})();
