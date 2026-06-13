
(function () {
    function initMoviePlayer(sourceUrl) {
        var video = document.getElementById("movie-player");
        var mask = document.getElementById("player-mask");
        if (!video || !sourceUrl) {
            return;
        }

        var loaded = false;
        var hls = null;

        function prepare() {
            if (loaded) {
                return;
            }
            loaded = true;
            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = sourceUrl;
                return;
            }
            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 90
                });
                hls.loadSource(sourceUrl);
                hls.attachMedia(video);
                return;
            }
            video.src = sourceUrl;
        }

        function start() {
            prepare();
            if (mask) {
                mask.classList.add("is-hidden");
            }
            video.controls = true;
            var playResult = video.play();
            if (playResult && typeof playResult.catch === "function") {
                playResult.catch(function () {});
            }
        }

        if (mask) {
            mask.addEventListener("click", start);
        }
        video.addEventListener("click", function () {
            if (video.paused) {
                start();
            }
        });
        video.addEventListener("play", function () {
            if (mask) {
                mask.classList.add("is-hidden");
            }
        });
        window.addEventListener("beforeunload", function () {
            if (hls && typeof hls.destroy === "function") {
                hls.destroy();
            }
        });
    }

    window.initMoviePlayer = initMoviePlayer;
})();
