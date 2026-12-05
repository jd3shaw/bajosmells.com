<template>
  <div class="app" :class="edition.rootClasses">
    <div>
      <a class="twitch-link" href="https://www.twitch.tv/bajo" target="_blank">{{ edition.twitchLinkText }}</a>
    </div>
    <div v-if="edition.isFestive" class="birthday-banner festive-banner">
      {{ edition.bannerText }}
    </div>
    <div @click="playVideo" class="background" ref="backgroundElement">
      <div class="image-wrap image-wrap-1">
        <img src="bajosmells1.png" alt="Background Image 1" style="width: 100%;" />
        <span v-if="edition.isFestive" class="party-hat">{{ edition.photoHats[0] }}</span>
        <span v-if="edition.poopVisible" class="poop-emoji">💩</span>
      </div>
      <div class="image-wrap image-wrap-3">
        <img src="bajosmells3.jpg" alt="Background Image 3" style="width: 100%;" />
        <span v-if="edition.isFestive" class="party-hat">{{ edition.photoHats[1] }}</span>
        <span v-if="edition.poopVisible" class="poop-emoji poop-emoji-alt">💩</span>
      </div>
      <div class="image-wrap image-wrap-2">
        <img src="bajosmells2.jpg" alt="Background Image 2" style="width: 100%;" />
        <span v-if="edition.isFestive" class="party-hat">{{ edition.photoHats[2] }}</span>
        <span v-if="edition.poopVisible" class="poop-emoji">💩</span>
      </div>
    </div>
    <div class="click-text" @click="handleClick">
      {{ edition.clickText }}
    </div>
    <video v-if="showVideo" autoplay @ended="stopVideo" ref="videoElement">
      <source src="bajosmells.mp4" type="video/mp4" />
    </video>
    <div>
      <a href="/he-also-has-worms" class="form">{{ edition.formText }}</a>
    </div>
    <div v-if="edition.isFestive" class="confetti-layer" aria-hidden="true">
      <span
        v-for="piece in confettiPieces"
        :key="piece.id"
        class="confetti-piece"
        :style="piece.style"
      >{{ piece.emoji }}</span>
    </div>
  </div>
</template>

<script>
import { resolveSiteEdition } from '@/utils/edition';

export default {
  data() {
    return {
      showVideo: false,
      edition: resolveSiteEdition(new Date(), ''),
      confettiPieces: [],
    };
  },
  created() {
    // Pure date logic lives in @/utils/edition — preview with ?birthday=1,
    // ?christmas=1, ?newyear=1, or ?date=YYYY-MM-DD on any day of the year.
    this.edition = resolveSiteEdition(new Date(), window.location.search);
    if (this.edition.isFestive) {
      this.confettiPieces = this.buildConfetti(this.edition.confettiEmojis);
    }
  },
  mounted() {
    // Add click event listener to the entire document
    document.addEventListener('click', this.togglePlayPause);
    if (this.edition.title) {
      document.title = this.edition.title;
    }
  },
  beforeUnmount() { // Use beforeUnmount instead of beforeDestroy
    // Remove click event listener from the document
    document.removeEventListener('click', this.togglePlayPause);
  },
  methods: {
    buildConfetti(emojis) {
      const pieces = [];
      for (let i = 0; i < 28; i += 1) {
        pieces.push({
          id: i,
          emoji: emojis[i % emojis.length],
          style: {
            left: `${(i * 37) % 100}%`,
            animationDelay: `${(i % 7) * 0.9}s`,
            animationDuration: `${4 + (i % 5)}s`,
          },
        });
      }
      return pieces;
    },
    playVideo() {
      this.showVideo = true;
      const video = this.$refs.videoElement;
      if (video) {
        video.play();
      }
    },
    stopVideo() {
      this.showVideo = false;
      const video = this.$refs.videoElement;
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
    },
    togglePlayPause() {
      const video = this.$refs.videoElement;
      if (video) {
        if (video.paused) {
          if (video.ended) {
            this.stopVideo();
          } else {
            video.play();
          }
        } else {
          video.pause();
        }
      }
    },
  },
};
</script>

<style scoped>
.app {
  width: 100vw;
  height: 100vh;
  position: relative;
  margin: 0;
  padding: 0;
}

.background {
  width: 100%;
  height: 100%;
  position: absolute;
  overflow: hidden;
  display: flex;
}

.image-wrap {
  position: relative;
  display: flex;
}

/* Match the original (main) layout: the three background images occupied
   33% / 34% / 33% of the viewport width as direct flex children of
   .background. The wrappers now own those widths so the images inside
   (width: 100%) render exactly like they did before. */
.image-wrap-1,
.image-wrap-2 {
  width: 33%;
}

.image-wrap-3 {
  width: 34%;
}

.party-hat {
  position: absolute;
  top: 120px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 48px;
  z-index: 2;
  pointer-events: none;
  animation: hat-bounce 1.2s ease-in-out infinite;
}

@keyframes hat-bounce {
  0%, 100% { transform: translateX(-50%) translateY(0) rotate(-8deg); }
  50% { transform: translateX(-50%) translateY(-10px) rotate(8deg); }
}

/* Poop emojis partying above the bottom link bar in festive modes 💩 */
.poop-emoji {
  position: absolute;
  bottom: 72px;
  left: 6%;
  font-size: 40px;
  z-index: 2;
  pointer-events: none;
  animation: poop-wiggle 1.6s ease-in-out infinite;
}

.poop-emoji-alt {
  left: auto;
  right: 6%;
  animation-delay: 0.8s;
}

@keyframes poop-wiggle {
  0%, 100% { transform: rotate(-12deg) scale(1); }
  25% { transform: rotate(8deg) scale(1.15); }
  50% { transform: rotate(12deg) scale(1); }
  75% { transform: rotate(-8deg) scale(1.15); }
}

img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.click-text {
  position: fixed;
  top: 45%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 5px 5px;
  font-size: 12px;
  z-index: 3;
  pointer-events: none;
}

video {
  max-width: 90%;
  max-height: 80%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 4;
}

.form {
  position: absolute;
  bottom: 0px;
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 32px;
  display: inline-block;
  text-decoration: none;
  padding: 10px 20px;
  z-index: 5;
}
.form:hover {
  color: white;
}

.twitch-link {
  position: absolute;
  top: 0px;
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 32px;
  display: inline-block;
  text-decoration: none;
  padding: 10px 20px;
  z-index: 5;
}
.twitch-link:hover {
  color: white;
}

.birthday-app .twitch-link,
.birthday-app .twitch-link:hover {
  background: linear-gradient(90deg, #ff5f9e, #ffb84d, #6ee7b7, #7aa5ff);
  color: black;
  font-weight: bold;
}

.christmas-app .twitch-link,
.christmas-app .twitch-link:hover {
  background: linear-gradient(90deg, #b91c1c, #15803d, #facc15, #b91c1c);
  color: white;
  font-weight: bold;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
}

.newyear-app .twitch-link,
.newyear-app .twitch-link:hover {
  background: linear-gradient(90deg, #312e81, #7c3aed, #f59e0b, #0ea5e9);
  color: white;
  font-weight: bold;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
}

.festive-banner {
  position: absolute;
  top: 64px;
  left: 50%;
  transform: translateX(-50%);
  max-width: calc(100vw - 24px);
  box-sizing: border-box;
  background: rgba(255, 20, 147, 0.88);
  color: white;
  padding: 8px 18px;
  border-radius: 999px;
  font-size: 18px;
  line-height: 1.3;
  text-align: center;
  z-index: 5;
  pointer-events: none;
  white-space: normal;
  animation: banner-pulse 1.5s ease-in-out infinite;
}

.christmas-app .festive-banner {
  background: rgba(21, 128, 61, 0.92);
  border: 2px solid #facc15;
}

.newyear-app .festive-banner {
  background: rgba(49, 46, 129, 0.92);
  border: 2px solid #facc15;
}

@keyframes banner-pulse {
  0%, 100% { transform: translateX(-50%) scale(1); }
  50% { transform: translateX(-50%) scale(1.04); }
}

.confetti-layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 3;
}

.confetti-piece {
  position: absolute;
  top: -10%;
  font-size: 28px;
  animation-name: confetti-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes confetti-fall {
  0% { transform: translateY(-10vh) rotate(0deg); }
  100% { transform: translateY(110vh) rotate(360deg); }
}

@media (max-width: 768px) {
  .festive-app .twitch-link,
  .festive-app .form {
    font-size: clamp(16px, 4.4vw, 24px);
    padding: 10px 12px;
  }

  .festive-banner {
    top: 78px;
    font-size: 14px;
    padding: 6px 12px;
  }

  .party-hat {
    top: 144px;
    font-size: 34px;
  }

  .poop-emoji {
    bottom: 82px;
    font-size: 28px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .party-hat,
  .poop-emoji,
  .festive-banner,
  .confetti-piece {
    animation: none;
  }
}
</style>
