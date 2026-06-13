(function () {
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  ready(function () {
    var menuButton = document.querySelector("[data-menu-button]");
    var mobileNav = document.querySelector("[data-mobile-nav]");

    if (menuButton && mobileNav) {
      menuButton.addEventListener("click", function () {
        mobileNav.classList.toggle("is-open");
      });
    }

    var hero = document.querySelector("[data-hero]");
    if (hero) {
      var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
      var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
      var current = 0;
      var timer = null;

      function show(index) {
        if (!slides.length) return;
        current = (index + slides.length) % slides.length;
        slides.forEach(function (slide, slideIndex) {
          slide.classList.toggle("is-active", slideIndex === current);
        });
        dots.forEach(function (dot, dotIndex) {
          dot.classList.toggle("is-active", dotIndex === current);
        });
      }

      function start() {
        stop();
        timer = window.setInterval(function () {
          show(current + 1);
        }, 5200);
      }

      function stop() {
        if (timer) {
          window.clearInterval(timer);
          timer = null;
        }
      }

      dots.forEach(function (dot, index) {
        dot.addEventListener("click", function () {
          show(index);
          start();
        });
      });

      hero.addEventListener("mouseenter", stop);
      hero.addEventListener("mouseleave", start);
      show(0);
      start();
    }

    document.querySelectorAll("[data-filter-scope]").forEach(function (scope) {
      var form = scope.querySelector("[data-filter-form]");
      if (!form) return;
      var input = form.querySelector("[data-filter-input]");
      var category = form.querySelector("[data-filter-category]");
      var year = form.querySelector("[data-filter-year]");
      var empty = form.querySelector("[data-empty-state]");
      var items = Array.prototype.slice.call(scope.querySelectorAll(".searchable-item"));

      function applyFilter() {
        var keyword = normalize(input && input.value);
        var selectedCategory = normalize(category && category.value);
        var selectedYear = normalize(year && year.value);
        var visible = 0;

        items.forEach(function (item) {
          var haystack = normalize([
            item.getAttribute("data-title"),
            item.getAttribute("data-region"),
            item.getAttribute("data-genre"),
            item.getAttribute("data-tags"),
            item.textContent
          ].join(" "));
          var itemYear = normalize(item.getAttribute("data-year"));
          var categoryMatch = !selectedCategory || haystack.indexOf(selectedCategory) !== -1;
          var yearMatch = !selectedYear || itemYear === selectedYear;
          var keywordMatch = !keyword || haystack.indexOf(keyword) !== -1;
          var matched = categoryMatch && yearMatch && keywordMatch;
          item.style.display = matched ? "" : "none";
          if (matched) visible += 1;
        });

        if (empty) {
          empty.classList.toggle("is-visible", visible === 0);
        }
      }

      [input, category, year].forEach(function (element) {
        if (element) {
          element.addEventListener("input", applyFilter);
          element.addEventListener("change", applyFilter);
        }
      });
    });
  });

  window.setupMoviePlayer = function (videoId, overlayId, videoSource) {
    var video = document.getElementById(videoId);
    var overlay = document.getElementById(overlayId);
    var attached = false;
    var hlsInstance = null;

    if (!video || !videoSource) return;

    function attach() {
      if (attached) return;
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = videoSource;
      } else if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hlsInstance.loadSource(videoSource);
        hlsInstance.attachMedia(video);
      } else {
        video.src = videoSource;
      }
      attached = true;
    }

    function play() {
      attach();
      if (overlay) {
        overlay.classList.add("is-hidden");
      }
      var promise = video.play();
      if (promise && promise.catch) {
        promise.catch(function () {
          video.controls = true;
        });
      }
    }

    if (overlay) {
      overlay.addEventListener("click", play);
    }

    video.addEventListener("click", function () {
      if (video.paused) {
        play();
      }
    });

    video.addEventListener("play", function () {
      if (overlay) {
        overlay.classList.add("is-hidden");
      }
    });

    window.addEventListener("pagehide", function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  };
})();
