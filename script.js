const preparation = document.querySelector("#preparation");
const reveal = document.querySelector("#reveal");
const revealButton = document.querySelector("#start-button");
const countdown = document.querySelector("#countdown");
const curtains = document.querySelector("#curtain-transition");
const firstOptions = document.querySelector("#first-options");
const secondOptions = document.querySelector("#second-options");
const firstButton = document.querySelector("#play-first");
const secondButton = document.querySelector("#play-second");

let firstPlayer;
let secondPlayer;
let firstReady = false;
let secondReady = false;
let revealed = false;
let waiting = false;

function playFirst() {
  if (firstReady && !revealed) firstPlayer.playVideo();
  else firstOptions.open = true;
}

function playSecond() {
  if (secondReady && revealed) secondPlayer.playVideo();
  else secondOptions.open = true;
}

firstButton.addEventListener("click", playFirst);
secondButton.addEventListener("click", playSecond);

window.onYouTubeIframeAPIReady = () => {
  firstPlayer = new YT.Player("first-player", {
    videoId: "zmvsw2ILX5k",
    playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
    events: {
      onReady: () => { firstReady = true; if (!revealed) firstPlayer.playVideo(); },
      onError: () => { firstOptions.open = true; },
    },
  });
  secondPlayer = new YT.Player("second-player", {
    videoId: "MLd3E6_f5Rg",
    playerVars: { start: 145, playsinline: 1, rel: 0 },
    events: {
      onReady: () => {
        secondReady = true;
        // Cue the requested position while the first page is still visible.
        secondPlayer.cueVideoById({ videoId: "MLd3E6_f5Rg", startSeconds: 145 });
        if (revealed) secondPlayer.playVideo();
      },
      onError: () => { secondOptions.open = true; },
    },
  });
};

const api = document.createElement("script");
api.src = "https://www.youtube.com/iframe_api";
api.onerror = () => {
  firstOptions.open = true;
  secondOptions.open = true;
};
document.head.appendChild(api);

// The reveal never waits for the network, YouTube, or music playback.
revealButton.addEventListener("click", () => {
  if (waiting) return;
  waiting = true;
  revealButton.disabled = true;
  let seconds = 10;
  countdown.textContent = `A preparar a surpresa… ${seconds}`;

  const timer = window.setInterval(() => {
    seconds -= 1;
    if (seconds > 0) {
      countdown.textContent = `A preparar a surpresa… ${seconds}`;
      return;
    }

    window.clearInterval(timer);
    countdown.textContent = "A revelar…";
    curtains.classList.add("is-closing");

    window.setTimeout(() => {
      revealed = true;
      if (firstReady) firstPlayer.pauseVideo();
      preparation.classList.add("is-hidden");
      reveal.classList.remove("is-hidden");
      reveal.setAttribute("aria-hidden", "false");
      window.scrollTo(0, 0);
      if (secondReady) secondPlayer.playVideo();

      curtains.classList.add("is-opening");
      window.setTimeout(() => curtains.classList.remove("is-closing", "is-opening"), 1400);
    }, 1100);
  }, 1000);
});