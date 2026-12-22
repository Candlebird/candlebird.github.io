// The bar at the top of every Candlebird site. Each site loads this one file:
//   <script src="/candlebird-header.js" defer></script>
// It lives in a shadow root, so the site's styles and the bar's can't affect each other.
// The bar scrolls away with the page. Full-height layouts can subtract var(--candlebird-bar, 0px).
(() => {
  if (document.querySelector('candlebird-header')) return;
  const bar = document.createElement('candlebird-header');
  bar.attachShadow({ mode: 'open' }).innerHTML = `
    <style>
      :host { all: initial; display: block; height: 44px; background: #1a2148; }
      nav {
        box-sizing: border-box; display: flex; align-items: center; gap: clamp(12px, 4vw, 24px);
        height: 44px; max-width: 1200px; margin: 0 auto; padding: 0 16px;
        font: 15px/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      }
      a { display: flex; align-items: center; height: 44px; color: #d5daf2; text-decoration: none; white-space: nowrap; }
      a:hover { color: #fff; text-decoration: underline; text-underline-offset: 4px; }
      a:focus-visible { outline: 2px solid #ffb454; outline-offset: -4px; border-radius: 6px; }
      .home { gap: 8px; margin-right: auto; color: #fff; font-weight: 650; }
      img { display: block; width: 28px; height: 28px; }
      @media print { :host { display: none; } }
    </style>
    <nav aria-label="Candlebird">
      <a class="home" href="/"><img src="/favicon.png" alt="" width="28" height="28">Candlebird</a>
      <a href="/#games">Games</a>
      <a href="/#wedding">Wedding</a>
      <a href="/#other">Other</a>
    </nav>`;
  document.documentElement.style.setProperty('--candlebird-bar', '44px');
  document.body.prepend(bar);
})();
