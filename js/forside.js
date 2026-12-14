const heroVideo = document.querySelector("#hero-video");
const playback = document.querySelector("[data-hero-playback]");

if (heroVideo && playback) {
  function updatePlaybackButton() {
    const playing = !heroVideo.paused;
    playback.toggleAttribute("data-playing", playing);
    playback.setAttribute("aria-label", playing ? "Sæt videoen på pause" : "Afspil video");
  }

  playback.addEventListener("click", async () => {
    if (!heroVideo.paused) {
      heroVideo.pause();
      return;
    }

    try {
      await heroVideo.play();
    } catch {
      updatePlaybackButton();
    }
  });

  heroVideo.addEventListener("play", updatePlaybackButton);
  heroVideo.addEventListener("pause", updatePlaybackButton);
  playback.hidden = false;
}
