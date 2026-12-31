<template>
  <div class="app" :class="edition.rootClasses">
    <a class="twitch-link" href="https://www.twitch.tv/bajo" target="_blank">{{ edition.twitchLinkText }}</a>
    <div v-if="edition.isFestive" class="birthday-banner festive-banner">
      {{ edition.bannerText }}
    </div>
    <div @click="playVideo" class="background" ref="backgroundElement">
      <div class="image-wrap image-wrap-1">
        <img src="bajosmells1.png" alt="Background Image 1" />
        <span
          v-for="sticker in edition.columnStickers[0]"
          :key="sticker.id"
          :class="['photo-sticker', `sticker-${sticker.slot}`]"
          :style="sticker.style"
          aria-hidden="true"
        >{{ sticker.emoji }}</span>
      </div>
      <div class="image-wrap image-wrap-3">
        <img src="bajosmells3.jpg" alt="Background Image 3" />
        <span
          v-for="sticker in edition.columnStickers[1]"
          :key="sticker.id"
          :class="['photo-sticker', `sticker-${sticker.slot}`]"
          :style="sticker.style"
          aria-hidden="true"
        >{{ sticker.emoji }}</span>
      </div>
      <div class="image-wrap image-wrap-2">
        <img src="bajosmells2.jpg" alt="Background Image 2" />
        <span
          v-for="sticker in edition.columnStickers[2]"
          :key="sticker.id"
          :class="['photo-sticker', `sticker-${sticker.slot}`]"
          :style="sticker.style"
          aria-hidden="true"
        >{{ sticker.emoji }}</span>
      </div>
      <div class="click-text">
        {{ edition.clickText }}
      </div>
    </div>
    <video v-if="showVideo" autoplay playsinline @ended="stopVideo" ref="videoElement">
      <source src="bajosmells.mp4" type="video/mp4" />
    </video>
    <a href="/he-also-has-worms" class="form">{{ edition.formText }}</a>
    <div v-if="edition.isFestive" class="confetti-layer" aria-hidden="true">
      <span
        v-for="piece in edition.confettiPieces"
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
    };
  },
  created() {
    // Pure date + random placement logic lives in @/utils/edition — preview with
    // ?birthday=1, ?christmas=1, ?newyear=1, or ?date=YYYY-MM-DD on any day.
    this.edition = resolveSiteEdition(new Date(), window.location.search);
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
  width: 100%;
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  position: relative;
  margin: 0;
  padding: 0;
  background: black;
  overflow: hidden;
}

.background {
  position: relative;
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow: hidden;
  display: flex;
}

.image-wrap {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

/* Match the original (main) layout on wide/landscape viewports:
   33% / 34% / 33% columns inside .background. */
.image-wrap-1,
.image-wrap-2 {
  width: 33%;
}

.image-wrap-3 {
  width: 34%;
}

.photo-sticker {
  position: absolute;
  left: var(--sticker-left, 50%);
  transform: translateX(-50%);
  font-size: var(--sticker-size, 42px);
  z-index: 2;
  pointer-events: none;
}

.sticker-top,
.sticker-side {
  top: var(--sticker-top, 24%);
  animation: hat-bounce 1.2s ease-in-out infinite;
}

@keyframes hat-bounce {
  0%, 100% { transform: translateX(-50%) translateY(0) rotate(-8deg); }
  50% { transform: translateX(-50%) translateY(-10px) rotate(8deg); }
}

/* Poop & accent emojis scattered above the bottom link bar in festive modes 💩 */
.sticker-bottom {
  bottom: var(--sticker-bottom, 18%);
  animation: poop-wiggle 1.6s ease-in-out infinite;
}

@keyframes poop-wiggle {
  0%, 100% { transform: translateX(-50%) rotate(-12deg) scale(1); }
  25% { transform: translateX(-50%) rotate(8deg) scale(1.15); }
  50% { transform: translateX(-50%) rotate(12deg) scale(1); }
  75% { transform: translateX(-50%) rotate(-8deg) scale(1.15); }
}

img {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.click-text {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 12px;
  width: fit-content;
  max-width: calc(100% - 32px);
  margin-inline: auto;
  background: rgba(0, 0, 0, 0.78);
  color: white;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: clamp(12px, 2.8vw, 14px);
  line-height: 1.3;
  text-align: center;
  z-index: 4;
  pointer-events: none;
}

video {
  max-width: 92%;
  max-height: 82%;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 6;
}

.form,
.twitch-link {
  position: relative;
  display: block;
  width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  text-align: center;
  text-wrap: balance;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: clamp(15px, 3.6vw, 30px);
  line-height: 1.25;
  text-decoration: none;
  padding: 10px 16px;
  z-index: 5;
}

.form {
  padding-bottom: calc(10px + env(safe-area-inset-bottom));
}

.form:hover,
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
  position: relative;
  flex-shrink: 0;
  width: fit-content;
  max-width: calc(100% - 24px);
  margin: 8px auto;
  box-sizing: border-box;
  background: rgba(255, 20, 147, 0.88);
  color: white;
  padding: 8px 16px;
  border-radius: 16px;
  font-size: clamp(13px, 3.3vw, 18px);
  line-height: 1.3;
  text-align: center;
  text-wrap: balance;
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
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.03); }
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

/* Portrait phones: replace 3 skinny horizontal columns with a 2-column collage */
@media (max-width: 768px) and (orientation: portrait) {
  .twitch-link,
  .form {
    font-size: clamp(14px, 3.7vw, 20px);
    padding: 9px 12px;
  }

  .form {
    padding-bottom: calc(9px + env(safe-area-inset-bottom));
  }

  .festive-banner {
    margin: 6px auto;
    padding: 6px 14px;
    font-size: clamp(13px, 3.4vw, 16px);
  }

  .background {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 4px;
    padding-bottom: 36px;
    box-sizing: border-box;
  }

  .click-text {
    bottom: 4px;
    padding: 4px 10px;
  }

  .image-wrap {
    width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }

  .image-wrap-3 {
    grid-column: 1;
    grid-row: 1 / 3;
    align-self: center;
    height: auto;
    aspect-ratio: 1079 / 2096;
    max-height: 100%;
  }

  .image-wrap-1 {
    grid-column: 2;
    grid-row: 1;
    align-self: center;
    height: auto;
    aspect-ratio: 1 / 1;
    max-height: 100%;
  }

  .image-wrap-2 {
    grid-column: 2;
    grid-row: 2;
  }

  .image-wrap-2 img {
    object-fit: cover;
    object-position: center 18%;
  }

  .photo-sticker {
    font-size: calc(var(--sticker-size, 42px) * 0.72);
  }

  .confetti-piece {
    font-size: 22px;
  }
}

/* Short / landscape mobile screens (often wider than 768px) */
@media (max-height: 520px) {
  .twitch-link,
  .form {
    font-size: clamp(13px, 2.4vw, 18px);
    padding: 6px 12px;
  }

  .form {
    padding-bottom: calc(6px + env(safe-area-inset-bottom));
  }

  .festive-banner {
    margin: 4px auto;
    padding: 4px 12px;
    font-size: 13px;
  }

  .click-text {
    bottom: 8px;
    padding: 4px 10px;
    font-size: 12px;
  }

  .photo-sticker {
    font-size: calc(var(--sticker-size, 42px) * 0.65);
  }

  .confetti-piece {
    font-size: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .photo-sticker,
  .festive-banner {
    animation: none;
  }

  .confetti-layer {
    display: none;
  }
}
</style>
