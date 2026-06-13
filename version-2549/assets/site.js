(function () {
    var menuButton = document.querySelector('[data-menu-toggle]');
    var mobileMenu = document.querySelector('[data-mobile-menu]');

    if (menuButton && mobileMenu) {
        menuButton.addEventListener('click', function () {
            mobileMenu.classList.toggle('is-open');
        });
    }

    function setupHero() {
        var hero = document.querySelector('[data-hero]');
        if (!hero) {
            return;
        }

        var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        var prev = hero.querySelector('[data-hero-prev]');
        var next = hero.querySelector('[data-hero-next]');
        var current = 0;
        var timer;

        function show(index) {
            if (!slides.length) {
                return;
            }

            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === current);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === current);
            });
        }

        function play() {
            stop();
            timer = window.setInterval(function () {
                show(current + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
            }
        }

        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener('click', function () {
                show(dotIndex);
                play();
            });
        });

        if (prev) {
            prev.addEventListener('click', function () {
                show(current - 1);
                play();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                show(current + 1);
                play();
            });
        }

        hero.addEventListener('mouseenter', stop);
        hero.addEventListener('mouseleave', play);
        show(0);
        play();
    }

    function setupFilters() {
        var panels = Array.prototype.slice.call(document.querySelectorAll('[data-filter-panel]'));

        panels.forEach(function (panel) {
            var query = panel.querySelector('[data-filter-query]');
            var year = panel.querySelector('[data-filter-year]');
            var type = panel.querySelector('[data-filter-type]');
            var grid = document.querySelector('[data-filterable]');

            if (!grid) {
                return;
            }

            var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-search]'));
            var params = new URLSearchParams(window.location.search);
            var initialQuery = params.get('q');

            if (query && initialQuery) {
                query.value = initialQuery;
            }

            function apply() {
                var queryValue = query ? query.value.trim().toLowerCase() : '';
                var yearValue = year ? year.value : '';
                var typeValue = type ? type.value : '';

                cards.forEach(function (card) {
                    var haystack = (card.getAttribute('data-search') || '').toLowerCase();
                    var cardYear = card.getAttribute('data-year') || '';
                    var cardType = card.getAttribute('data-type') || '';
                    var matchQuery = !queryValue || haystack.indexOf(queryValue) !== -1;
                    var matchYear = !yearValue || cardYear === yearValue;
                    var matchType = !typeValue || cardType.indexOf(typeValue) !== -1;
                    card.classList.toggle('is-filter-hidden', !(matchQuery && matchYear && matchType));
                });
            }

            [query, year, type].forEach(function (control) {
                if (control) {
                    control.addEventListener('input', apply);
                    control.addEventListener('change', apply);
                }
            });

            apply();
        });
    }

    function setupPlayer() {
        var video = document.querySelector('[data-player]');
        if (!video) {
            return;
        }

        var src = video.getAttribute('data-hls');
        var button = document.querySelector('[data-play-button]');
        var message = document.querySelector('[data-player-message]');
        var hlsInstance = null;

        function setMessage(text) {
            if (message) {
                message.textContent = text || '';
            }
        }

        if (src) {
            if (typeof Hls !== 'undefined' && Hls.isSupported()) {
                hlsInstance = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(src);
                hlsInstance.attachMedia(video);
                hlsInstance.on(Hls.Events.ERROR, function (event, data) {
                    if (data && data.fatal) {
                        setMessage('视频加载失败，请稍后重试');
                    }
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = src;
            } else {
                video.src = src;
            }
        }

        function requestPlay() {
            var result = video.play();
            if (result && typeof result.catch === 'function') {
                result.catch(function () {
                    setMessage('请再次点击播放');
                });
            }
        }

        if (button) {
            button.addEventListener('click', function () {
                requestPlay();
            });
        }

        video.addEventListener('click', function () {
            if (video.paused) {
                requestPlay();
            }
        });

        video.addEventListener('play', function () {
            if (button) {
                button.classList.add('is-hidden');
            }
            setMessage('');
        });

        video.addEventListener('pause', function () {
            if (button) {
                button.classList.remove('is-hidden');
            }
        });

        window.addEventListener('pagehide', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        setupHero();
        setupFilters();
        setupPlayer();
    });
})();
