/* The YouTube player API lets the visitor's tap start the music reliably on mobile. */
const firstVideoId = "zmvsw2ILX5k";
const secondVideoId = "MLd3E6_f5Rg";
const secondStartTime = 145; // 2:25
let playerOne;
let playerTwo;
let firstPlayerReady = false;
let secondPlayerReady = false;
let started = false;
let musicOn = true;

const preparation = document.querySelector("#preparation");
const reveal = document.querySelector("#reveal");
const startButton = document.querySelector("#start-button");
const soundButton = document.querySelector("#sound-button");
const buttonLabel = startButton.querySelector(".button-label");
const curtainTransition = document.querySelector("#curtain-transition");
const waitTime = 3600;

function loadYouTubeApi() {
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

window.onYouTubeIframeAPIReady = () => {
  playerOne = new YT.Player("player-one", {
    videoId: firstVideoId,
    playerVars: { autoplay: 0, controls: 0, playsinline: 1, rel: 0, enablejsapi: 1, origin: window.location.origin },
    events: {
      onReady: () => {
        firstPlayerReady = true;
        if (started) startFirstSong();
      }
    }
  });
  playerTwo = new YT.Player("player-two", {
    videoId: secondVideoId,
    playerVars: { autoplay: 0, controls: 0, playsinline: 1, rel: 0, enablejsapi: 1, origin: window.location.origin },
    events: { onReady: () => {
      secondPlayerReady = true;
      if (started) startSecondSong();
    } }
  });
};

function startFirstSong() {
  if (!firstPlayerReady || !playerOne?.playVideo || !musicOn) return;
  playerOne.setVolume(70);
  playerOne.playVideo();
}

function startSecondSong() {
  if (!secondPlayerReady || !musicOn || !playerTwo?.playVideo) return;
  if (playerOne?.pauseVideo) playerOne.pauseVideo();
  playerTwo.seekTo(secondStartTime, true);
  playerTwo.setVolume(75);
  playerTwo.playVideo();
}

startButton.addEventListener("click", () => {
  if (started) return;
  started = true;
  startFirstSong();
  startButton.disabled = true;
  startButton.classList.add("is-waiting");
  let remaining = Math.ceil(waitTime / 1000);
  buttonLabel.textContent = `A preparar a expedição… ${remaining}`;
  const countdown = window.setInterval(() => {
    remaining -= 1;
    if (remaining > 0) buttonLabel.textContent = `A preparar a expedição… ${remaining}`;
  }, 1000);

  window.setTimeout(() => {
    window.clearInterval(countdown);
    buttonLabel.textContent = "A revelar…";
    curtainTransition.classList.add("is-opening");
    preparation.classList.add("is-hidden");
    reveal.classList.remove("is-hidden");
    reveal.setAttribute("aria-hidden", "false");
    reveal.querySelector(".reveal-content").animate(
      [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 950, easing: "cubic-bezier(.2,.75,.2,1)" }
    );
    startSecondSong();
    window.setTimeout(() => curtainTransition.remove(), 1500);
  }, waitTime);
});

soundButton.addEventListener("click", () => {
  musicOn = !musicOn;
  if (musicOn) {
    if (playerTwo?.playVideo) playerTwo.playVideo();
    soundButton.innerHTML = "<span>♪</span> Música ligada";
  } else {
    if (playerTwo?.pauseVideo) playerTwo.pauseVideo();
    soundButton.innerHTML = "<span>♪</span> Música desligada";
  }
  soundButton.setAttribute("aria-pressed", String(musicOn));
});

loadYouTubeApi();
