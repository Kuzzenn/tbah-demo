/* TBAH front end: menu, reveals, image skeletons, form button states.
   Motion uses transform and opacity only, and is skipped for prefers-reduced-motion. */
(function () {
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var mobile = window.matchMedia('(max-width: 960px)');

	/* ---------- Menu ---------- */
	var toggle = document.querySelector('.tbah-nav-toggle');
	var nav = document.getElementById('tbah-nav');
	if (toggle && nav) {
		toggle.addEventListener('click', function () {
			var open = toggle.getAttribute('aria-expanded') === 'true';
			toggle.setAttribute('aria-expanded', String(!open));
			nav.classList.toggle('is-open', !open);
		});

		// Each parent item gets its own plus/minus button; the link itself still goes to its page.
		nav.querySelectorAll('.menu-item-has-children').forEach(function (li, i) {
			var link = li.querySelector(':scope > a');
			var sub = li.querySelector(':scope > .sub-menu');
			if (!link || !sub) return;
			sub.id = sub.id || 'tbah-sub-' + i;
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'tbah-sub-toggle';
			btn.setAttribute('aria-expanded', 'false');
			btn.setAttribute('aria-controls', sub.id);
			btn.setAttribute('aria-label', 'Show ' + link.textContent.trim() + ' pages');
			btn.innerHTML = '<span class="tbah-plus" aria-hidden="true"><i></i><i></i></span>';
			link.after(btn);
			btn.addEventListener('click', function () {
				var open = btn.getAttribute('aria-expanded') === 'true';
				btn.setAttribute('aria-expanded', String(!open));
				btn.setAttribute('aria-label', (open ? 'Show ' : 'Hide ') + link.textContent.trim() + ' pages');
				li.classList.toggle('is-open', !open);
			});
		});

		document.addEventListener('keydown', function (e) {
			if (e.key !== 'Escape') return;
			if (nav.classList.contains('is-open')) { toggle.click(); toggle.focus(); }
			var openItem = document.activeElement && document.activeElement.closest('.menu-item-has-children');
			if (openItem && !mobile.matches) { openItem.querySelector('a').focus(); document.activeElement.blur(); }
		});
	}

	/* ---------- Header state on scroll ---------- */
	var header = document.getElementById('tbah-header');
	if (header) {
		var ticking = false;
		var onScroll = function () {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(function () { header.classList.toggle('is-scrolled', window.scrollY > 10); ticking = false; });
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
	}

	/* ---------- Image skeletons: shimmer until each image has loaded ---------- */
	document.querySelectorAll('.tbah-media img, .tbah-gallery img, .tbah-photo img').forEach(function (img) {
		var box = img.closest('.tbah-media, .gallery-icon, .tbah-photo');
		if (!box || img.complete && img.naturalWidth) return;
		box.classList.add('is-loading');
		var done = function () { box.classList.remove('is-loading'); box.classList.add('is-loaded'); };
		img.addEventListener('load', done, { once: true });
		img.addEventListener('error', done, { once: true });
	});
	document.querySelectorAll('.elementor-widget-google_maps .elementor-custom-embed').forEach(function (box) {
		var frame = box.querySelector('iframe');
		if (!frame) return;
		box.classList.add('tbah-media', 'is-loading');
		frame.addEventListener('load', function () { box.classList.remove('is-loading'); box.classList.add('is-loaded'); }, { once: true });
	});

	/* ---------- Reveal sections as they scroll into view ---------- */
	if (!reduce && 'IntersectionObserver' in window) {
		var targets = document.querySelectorAll('.e-parent:not(.tbah-hero-section) > .e-con-inner > *, .tbah-reveal-group');
		var io = new IntersectionObserver(function (entries) {
			entries.forEach(function (en) {
				if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
			});
		}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
		targets.forEach(function (el) {
			var r = el.getBoundingClientRect();
			if (r.top < window.innerHeight * 0.92) return; // already on screen: never hide it
			el.classList.add('tbah-reveal');
			io.observe(el);
		});
	}

	/* ---------- Contact form: button text states, error shake, success check ---------- */
	var form = document.querySelector('form.frm-fluent-form');
	if (form) {
		var btn = form.querySelector('.ff-btn-submit');
		var label = btn ? btn.textContent.trim() : '';
		var setLabel = function (text, state) {
			if (!btn) return;
			btn.classList.remove('is-sending', 'is-sent');
			if (state) btn.classList.add(state);
			btn.innerHTML = '<span class="tbah-btn-label">' + text + '</span>';
		};
		var shake = function () {
			if (reduce) return;
			form.classList.remove('tbah-shake');
			void form.offsetWidth; // restart the animation
			form.classList.add('tbah-shake');
		};
		form.addEventListener('submit', function () {
			setLabel('Sending…', 'is-sending');
			setTimeout(function () {
				if (form.querySelector('.ff-el-is-error')) { setLabel(label); shake(); }
			}, 120);
		});
		if (window.jQuery) {
			window.jQuery(form).on('fluentform_submission_success', function () {
				setLabel('Sent', 'is-sent');
				form.closest('.fluentform').classList.add('tbah-sent');
			});
			window.jQuery(form).on('fluentform_submission_failed', function () { setLabel(label); shake(); });
		}
	}
})();
