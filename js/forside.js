const heroVideo = document.querySelector("#hero-video");

if (heroVideo) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function updatePlayback() {
    if (reducedMotion.matches) {
      heroVideo.autoplay = false;
      heroVideo.pause();
    } else {
      // Vis stillbilledet, hvis browseren afviser autoplay.
      heroVideo.play().catch(() => {});
    }
  }

  reducedMotion.addEventListener("change", updatePlayback);
  updatePlayback();
}
