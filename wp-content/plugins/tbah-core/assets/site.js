/* TBAH: mobile menu toggle and keyboard-friendly dropdowns. */
(function () {
	var toggle = document.querySelector('.tbah-nav-toggle');
	var nav = document.getElementById('tbah-nav');
	if (!toggle || !nav) return;

	toggle.addEventListener('click', function () {
		var open = toggle.getAttribute('aria-expanded') === 'true';
		toggle.setAttribute('aria-expanded', String(!open));
		nav.classList.toggle('is-open', !open);
	});

	// On small screens, tapping a parent item opens its submenu instead of following the link.
	nav.querySelectorAll('.menu-item-has-children > a').forEach(function (link) {
		link.setAttribute('aria-haspopup', 'true');
		link.addEventListener('click', function (e) {
			if (window.matchMedia('(max-width: 960px)').matches) {
				var li = link.parentElement;
				if (!li.classList.contains('is-open')) {
					e.preventDefault();
					li.classList.add('is-open');
				}
			}
		});
	});

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && nav.classList.contains('is-open')) {
			toggle.click();
			toggle.focus();
		}
	});

	// Shadow under the header once the page scrolls.
	var header = document.getElementById('tbah-header');
	var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 10); };
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();
})();
