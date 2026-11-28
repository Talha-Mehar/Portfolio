/* Light / dark mode (one click, remembered) + the nav brand.
   Add  <script src="theme.js"></script>  inside <head> on every page. */
(function () {
  var root = document.documentElement;
  var KEY = 'portfolio-theme';

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  // apply saved theme immediately so the page never flashes light first
  root.setAttribute('data-theme', read() === 'dark' ? 'dark' : 'light');

  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('nav');
    if (!nav) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-toggle';
    btn.setAttribute('role', 'switch');
    btn.innerHTML =
      '<span class="knob">' +
      '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/>' +
      '<path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>' +
      '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>' +
      '</span>';
    // brand on the left, links grouped in the middle, switch on the right
    var links = document.createElement('div');
    links.className = 'nav-links';
    Array.prototype.slice.call(nav.children).forEach(function (el) {
      if (el.tagName === 'A') links.appendChild(el);
    });
    var brand = document.createElement('a');
    brand.className = 'nav-brand';
    brand.href = 'Index.html';
    brand.innerHTML = 'Portfolio<span>.</span>';
    nav.appendChild(brand);
    nav.appendChild(links);
    nav.appendChild(btn);

    function sync() {
      var dark = root.getAttribute('data-theme') === 'dark';
      btn.setAttribute('aria-checked', dark);
      btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.title = btn.getAttribute('aria-label');
    }

    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.classList.add('theme-anim');
      root.setAttribute('data-theme', next);
      save(next);
      sync();
      setTimeout(function () { root.classList.remove('theme-anim'); }, 400);
    });

    sync();
  });
})();