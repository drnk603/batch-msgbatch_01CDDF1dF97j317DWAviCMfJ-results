(function () {
  var header = document.querySelector('.dr-header');
  if (!header) return;

  var nav = header.querySelector('.dr-nav');
  var toggle = header.querySelector('.dr-nav-toggle');
  var linksWrap = header.querySelector('.dr-nav-links-wrap');

  if (!nav || !toggle || !linksWrap) return;

  toggle.addEventListener('click', function () {
    var isOpen = nav.classList.toggle('dr-nav-open');
    toggle.classList.toggle('dr-nav-toggle-active', isOpen);
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
})();
