
(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
            return;
        }
        callback();
    }

    ready(function () {
        setupNavigation();
        setupHero();
        setupSearchAndFilters();
    });

    function setupNavigation() {
        var toggle = document.querySelector("[data-nav-toggle]");
        if (!toggle) {
            return;
        }
        toggle.addEventListener("click", function () {
            document.body.classList.toggle("nav-open");
        });
    }

    function setupHero() {
        var hero = document.querySelector("[data-hero]");
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
        if (slides.length <= 1) {
            return;
        }
        var dotsWrap = hero.querySelector("[data-hero-dots]");
        var prev = hero.querySelector("[data-hero-prev]");
        var next = hero.querySelector("[data-hero-next]");
        var index = 0;
        var dots = [];

        slides.forEach(function (_, dotIndex) {
            if (!dotsWrap) {
                return;
            }
            var dot = document.createElement("button");
            dot.type = "button";
            dot.setAttribute("aria-label", "切换到第" + (dotIndex + 1) + "部");
            dot.addEventListener("click", function () {
                show(dotIndex);
            });
            dotsWrap.appendChild(dot);
            dots.push(dot);
        });

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === index);
            });
        }

        if (prev) {
            prev.addEventListener("click", function () {
                show(index - 1);
            });
        }
        if (next) {
            next.addEventListener("click", function () {
                show(index + 1);
            });
        }
        show(0);
        window.setInterval(function () {
            show(index + 1);
        }, 6200);
    }

    function setupSearchAndFilters() {
        var cards = Array.prototype.slice.call(document.querySelectorAll("[data-search-card]"));
        if (!cards.length) {
            return;
        }
        var input = document.querySelector("[data-search-input]");
        var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
        var activeFilter = "all";

        function apply() {
            var query = input ? input.value.trim().toLowerCase() : "";
            cards.forEach(function (card) {
                var text = card.getAttribute("data-search") || "";
                var category = card.getAttribute("data-category") || "";
                var okText = !query || text.indexOf(query) !== -1;
                var okFilter = activeFilter === "all" || category.split(/\s+/).indexOf(activeFilter) !== -1;
                card.hidden = !(okText && okFilter);
            });
        }

        buttons.forEach(function (button) {
            if (button.getAttribute("data-filter") === "all") {
                button.classList.add("is-active");
            }
            button.addEventListener("click", function () {
                activeFilter = button.getAttribute("data-filter") || "all";
                buttons.forEach(function (item) {
                    item.classList.toggle("is-active", item === button);
                });
                apply();
            });
        });

        if (input) {
            input.addEventListener("input", apply);
        }
        apply();
    }
})();
