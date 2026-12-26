/* ===========================
       SMOOTH VINTAGE BACKGROUND FADE-IN
    =========================== */
    (function initBackgroundFade() {
        const bgLayer = document.getElementById('bg-layer');
        const bgImg = new Image();
  
        const reveal = () => bgLayer.classList.add('is-ready');
  
        bgImg.onload = () => {
          // decode() guarantees the bitmap is fully ready before painting
          // — this is what prevents the "slice"/pop-in you were seeing.
          if (bgImg.decode) {
            bgImg.decode().then(reveal).catch(reveal);
          } else {
            reveal();
          }
        };
        bgImg.onerror = () => {}; // fail silently — gradients remain as fallback
  
        bgImg.src = 'assets/bg.webp';
      })();
  
      /* ===========================
         SFX & SOUND
      =========================== */
      const SFX = {
        click: new Audio('https://res.cloudinary.com/dbwqwgbtx/video/upload/v1793834548/freesound_community-camera-manual-click-39929_ebukss.mp3'),
        open: new Audio(''),
        flip: new Audio('')
      };
  
      const BG_MUSIC = new Audio('https://res.cloudinary.com/dbwqwgbtx/video/upload/v1798246378/Por_enquanto_n8ql84.mp3');
      BG_MUSIC.loop = true;
      BG_MUSIC.volume = 0.55;
      let isBgPlaying = false;
  
      const bgMusicToggle = document.getElementById('bg-music-toggle');
      const bgMusicIconSlot = document.getElementById('bg-music-icon-slot');
      const bgMusicLabel = document.getElementById('bg-music-label');
  
      function renderLucide() {
        if (window.lucide) window.lucide.createIcons();
      }
  
      function syncSoundUI() {
        bgMusicToggle.classList.toggle('is-on', isBgPlaying);
        bgMusicToggle.classList.toggle('is-off', !isBgPlaying);
        bgMusicToggle.setAttribute('aria-pressed', String(isBgPlaying));
        bgMusicLabel.textContent = isBgPlaying ? 'On' : 'Off';
        bgMusicIconSlot.innerHTML = `<i data-lucide="${isBgPlaying ? 'volume-2' : 'volume-x'}" size="13"></i>`;
        renderLucide();
      }
  
      function playSFX(sound) {
        if (!sound) return;
        sound.currentTime = 0;
        sound.play().catch(() => {});
      }
  
      function startBgMusic() {
        isBgPlaying = true;
        syncSoundUI();
        BG_MUSIC.play().catch(() => {});
      }
  
      function stopBgMusic() {
        BG_MUSIC.pause();
        BG_MUSIC.currentTime = 0;
        isBgPlaying = false;
        syncSoundUI();
      }
  
      bgMusicToggle.addEventListener('click', () => {
        playSFX(SFX.click);
        isBgPlaying ? stopBgMusic() : startBgMusic();
      });
  
      /* ===========================
         PRELOADER
      =========================== */
      const preloadAssets = [
        'assets/1.png',
        'assets/2.png',
        'assets/3.png',
        'assets/cassia.webp',
        'assets/br.jpg',
        'assets/samba.jpg',
        'https://res.cloudinary.com/dbwqwgbtx/video/upload/v1798246378/Por_enquanto_n8ql84.mp3',
        'https://res.cloudinary.com/dbwqwgbtx/video/upload/v1798246021/Amor_pra_recome%C3%A7ar_yblxn4.mp4',
        'https://res.cloudinary.com/dbwqwgbtx/video/upload/v1798246033/Caetano_Veloso_-_Samba_de_Ver%C3%A3o_pxh3v2.mp4'
      ];
  
      const openBtn = document.getElementById('open-card-btn');
      const openBtnContent = document.getElementById('open-btn-content');
  
      let assetsLoaded = false;
      let loadedCount = 0;
      const totalAssets = preloadAssets.length;
  
      function updateLoader() {
        if (assetsLoaded) {
          openBtnContent.innerHTML = `<i data-lucide="mail-open" size="15"></i> Open`;
          openBtn.disabled = false;
          renderLucide();
        } else {
          openBtnContent.innerHTML = `<span class="dot-loader"><span></span><span></span><span></span></span>`;
        }
      }
  
      function checkAllLoaded() {
        loadedCount++;
        if (loadedCount >= totalAssets) {
          assetsLoaded = true;
          updateLoader();
        }
      }
  
      preloadAssets.forEach(url => {
        if (url.endsWith('.mp3') || url.endsWith('.mp4')) {
          const audio = new Audio();
          audio.preload = 'auto';
          audio.addEventListener('canplaythrough', checkAllLoaded, { once: true });
          audio.addEventListener('error', checkAllLoaded, { once: true });
          audio.src = url;
        } else {
          const img = new Image();
          img.onload = checkAllLoaded;
          img.onerror = checkAllLoaded;
          img.src = url;
        }
      });
  
      setTimeout(() => {
        if (!assetsLoaded) {
          setTimeout(() => {
            if (!assetsLoaded) {
              assetsLoaded = true;
              updateLoader();
            }
          }, 3000);
        }
      }, 500);
  
      openBtn.disabled = true;
      updateLoader();
  
      /* ===========================
         STAGE NAVIGATION
      =========================== */
      const stages = document.querySelectorAll('.stage');
      const dots = document.querySelectorAll('.stage-dot');
      const prevStageBtn = document.getElementById('prev-stage-btn');
      const nextStageBtn = document.getElementById('next-stage-btn');
      let currentStage = 0;
  
      function updateStageUI() {
        stages.forEach((s, i) => s.classList.toggle('active', i === currentStage));
        dots.forEach((d, i) => d.classList.toggle('active', i === currentStage));
  
        prevStageBtn.disabled = currentStage === 0;
  
        if (currentStage === 0) {
          nextStageBtn.innerHTML = 'Open <i data-lucide="mail-open" size="14"></i>';
        } else if (currentStage === stages.length - 1) {
          nextStageBtn.innerHTML = 'Replay <i data-lucide="rotate-ccw" size="14"></i>';
        } else {
          nextStageBtn.innerHTML = 'Next <i data-lucide="arrow-right" size="14"></i>';
        }
        renderLucide();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
  
      function goToStage(index, sfxType = 'flip') {
        if (index < 0 || index >= stages.length) return;
        playSFX(SFX[sfxType]);
        currentStage = index;
        updateStageUI();
      }
  
      /* Reset to initial envelope state on Replay */
      function resetCardToStart() {
        // stop all audio with fade
        fadeOutAudio(audio, () => {
          audio.pause();
          audio.currentTime = 0;
        });
        isPlaying = false;
        syncPlayIcon();
        stopBgMusic();
  
        // hide header & footer again
        document.body.classList.remove('card-opened');
  
        // go back to envelope
        currentStage = 0;
        updateStageUI();
  
        // restore open button state (enabled, correct label)
        if (assetsLoaded) {
          openBtn.disabled = false;
          openBtnContent.innerHTML = `<i data-lucide="mail-open" size="15"></i> Open`;
          renderLucide();
        }
      }
  
      openBtn.addEventListener('click', () => {
        if (!assetsLoaded) return;
        playSFX(SFX.click);
        startBgMusic();
        document.body.classList.add('card-opened');
        goToStage(1, 'open');
      });
  
      document.getElementById('back-to-songs-btn').addEventListener('click', () => {
        playSFX(SFX.click);
        goToStage(3);
      });
  
      prevStageBtn.addEventListener('click', () => {
        playSFX(SFX.click);
        goToStage(currentStage - 1);
      });
  
      nextStageBtn.addEventListener('click', () => {
        playSFX(SFX.click);
        if (currentStage === stages.length - 1) {
          // Replay
          resetCardToStart();
        } else {
          if (currentStage === 0) startBgMusic();
          goToStage(currentStage + 1, currentStage === 0 ? 'open' : 'flip');
        }
      });
  
      dots.forEach(dot => {
        dot.addEventListener('click', () => {
          playSFX(SFX.click);
          goToStage(Number(dot.dataset.target));
        });
      });
  
      /* ===========================
         PLAYLIST + STORY
      =========================== */
      const tracks = [
        {
          title: 'Por enquanto (For now)',
          artist: 'Cássia Eller/ Renato Russo',
          why: 'I added this one because it always brings back our longest, easiest conversations.',
          story: 'This song you are listening right now was born when the friends Renato Russo and Cássia Eller were discussing and exchanging life views (a bit like us), and it has a beautiful lesson underneath it. The philosophy behind "Por Enquanto" is radical acceptance and staying present when you do not have all the answers yet. It reminds me of how our lives changed, but we never forgot one another.',
          duration: '2:07',
          cover: 'assets/cassia.webp',
          src: 'https://res.cloudinary.com/dbwqwgbtx/video/upload/v1798246378/Por_enquanto_n8ql84.mp3',
          translationUrl: 'https://www.letras.mus.br/cassia-eller/12565/traduction-francaise.html'
        },
        {
          title: 'Amor para recomeçar (Love to start again)',
          artist: 'Frejat',
          why: 'A nod to our friendship and my sincere wishes for you.',
          story: 'This song is about courageous renewal; Choosing to stay open to love and life even after disappointment, exhaustion, or heartbreak. It sounds like a friendly advice to live life at its fullest. And ultimately, as a friend, this is my wish for you.',
          duration: '3:34',
          cover: 'assets/br.jpg',
          src: 'https://res.cloudinary.com/dbwqwgbtx/video/upload/v1798246021/Amor_pra_recome%C3%A7ar_yblxn4.mp4',
          translationUrl: 'https://www.letras.mus.br/frejat/46044/traduction-francaise.html#album:amor-pra-recomecar-2001'
        },
        {
          title: 'Samba de Verão',
          artist: 'Caetano Veloso',
          why: 'This lyrics does not mean anything to us but...',
          story: 'Although the lyrics does not talk about us, this is the song I was listening to when we spoke for the first time. I thought you deserved to listen to it too XD',
          duration: '3:09',
          cover: 'assets/samba.jpg',
          src: 'https://res.cloudinary.com/dbwqwgbtx/video/upload/v1798246033/Caetano_Veloso_-_Samba_de_Ver%C3%A3o_pxh3v2.mp4',
          translationUrl: 'https://www.letras.mus.br/caetano-veloso/44770/traduction-francaise.html'
        }
      ];
  
      const audio = new Audio();
      let trackIndex = 0;
      let isPlaying = false;
  
      const trackListEl = document.getElementById('track-list');
      const playerHeading = document.getElementById('player-heading');
      const playerArt = document.getElementById('player-art');
      const deckArt = document.getElementById('deck-art');
      const playerTitle = document.getElementById('player-title');
      const playerArtist = document.getElementById('player-artist');
      const songStory = document.getElementById('song-story');
      const translationLink = document.getElementById('translation-link');
      const playPauseBtn = document.getElementById('play-pause-btn');
      const playIconSlot = document.getElementById('play-icon-slot');
      const progressFill = document.getElementById('progress-fill');
      const progressContainer = document.getElementById('progress-container');
      const currentTimeEl = document.getElementById('current-time');
      const durationTimeEl = document.getElementById('duration-time');
      const timeMeta = document.getElementById('time-meta');
  
      /* ---------- FADE HELPERS ---------- */
      const FADE_MS = 350;
  
      function fadeOutAudio(audioEl, callback) {
        // cancel any existing fade
        if (audioEl._fadeTimer) clearInterval(audioEl._fadeTimer);
        const startVol = audioEl.volume;
        const steps = 12;
        let step = 0;
        audioEl._fadeTimer = setInterval(() => {
          step++;
          const v = startVol * (1 - step / steps);
          audioEl.volume = Math.max(0, v);
          if (step >= steps) {
            clearInterval(audioEl._fadeTimer);
            audioEl._fadeTimer = null;
            if (callback) callback();
          }
        }, FADE_MS / steps);
      }
  
      function fadeInAudio(audioEl, targetVol = 1, callback) {
        if (audioEl._fadeTimer) clearInterval(audioEl._fadeTimer);
        audioEl.volume = 0;
        const steps = 12;
        let step = 0;
        audioEl._fadeTimer = setInterval(() => {
          step++;
          const v = targetVol * (step / steps);
          audioEl.volume = Math.min(targetVol, v);
          if (step >= steps) {
            clearInterval(audioEl._fadeTimer);
            audioEl._fadeTimer = null;
            if (callback) callback();
          }
        }, FADE_MS / steps);
      }
  
      /* ---------- UI FADE WHEN SWITCHING TRACK ---------- */
      function fadeUISwitch(updateFn) {
        const fadeEls = [
          deckArt, playerHeading, playerTitle, playerArtist,
          songStory, translationLink, progressFill, timeMeta
        ];
        fadeEls.forEach(el => el && el.classList.add('is-fading'));
  
        setTimeout(() => {
          updateFn();
          fadeEls.forEach(el => el && el.classList.remove('is-fading'));
        }, 220);
      }
  
      function syncPlayIcon() {
        playIconSlot.innerHTML = `<i data-lucide="${isPlaying ? 'pause' : 'play'}" size="16"></i>`;
        renderLucide();
      }
  
      function renderTrackList() {
        trackListEl.innerHTML = '';
        tracks.forEach((track, i) => {
          const row = document.createElement('div');
          row.className = `track-row ${i === trackIndex ? 'active' : ''}`;
          row.innerHTML = `
            <div class="track-left">
              <span class="track-num">${i + 1}</span>
              <div>
                <span class="track-name">${track.title}</span>
                <p class="track-why">${track.why}</p>
              </div>
            </div>
            <div class="track-right">
              <span>${track.duration}</span>
              <i data-lucide="chevron-right" size="16"></i>
            </div>
          `;
          row.addEventListener('click', () => {
            stopBgMusic();
            playSFX(SFX.click);
            loadTrack(i, true);
            goToStage(4);
          });
          trackListEl.appendChild(row);
        });
        renderLucide();
      }
  
      /* Load a track with optional fade + autoplay */
      function loadTrack(index, autoplay = false) {
        // fade out current audio if it's playing
        const doLoad = () => {
          trackIndex = index;
          const track = tracks[trackIndex];
  
          audio.src = track.src;
          audio.volume = 0;
  
          playerHeading.textContent = track.title;
          playerArt.src = track.cover;
          playerTitle.textContent = track.title;
          playerArtist.textContent = track.artist;
          durationTimeEl.textContent = track.duration;
          songStory.textContent = track.story;
          translationLink.href = track.translationUrl;
          progressFill.style.width = '0%';
          currentTimeEl.textContent = '0:00';
  
          renderTrackList();
  
          if (autoplay) {
            audio.play().then(() => {
              fadeInAudio(audio, 1);
              isPlaying = true;
              syncPlayIcon();
            }).catch(() => {
              isPlaying = false;
              syncPlayIcon();
            });
          }
        };
  
        if (!audio.paused && !audio.ended) {
          // fade audio out, fade UI, then load
          fadeUISwitch(() => {
            fadeOutAudio(audio, () => {
              audio.pause();
              doLoad();
            });
          });
        } else {
          fadeUISwitch(doLoad);
        }
      }
  
      function playTrack() {
        stopBgMusic();
        audio.play().then(() => {
          fadeInAudio(audio, 1);
        }).catch(() => {});
        isPlaying = true;
        syncPlayIcon();
      }
  
      function pauseTrack() {
        fadeOutAudio(audio, () => {
          audio.pause();
        });
        isPlaying = false;
        syncPlayIcon();
      }
  
      playPauseBtn.addEventListener('click', () => {
        playSFX(SFX.click);
        isPlaying ? pauseTrack() : playTrack();
      });
  
      document.getElementById('next-track-btn').addEventListener('click', () => {
        playSFX(SFX.click);
        loadTrack((trackIndex + 1) % tracks.length, true);
      });
  
      document.getElementById('prev-track-btn').addEventListener('click', () => {
        playSFX(SFX.click);
        loadTrack((trackIndex - 1 + tracks.length) % tracks.length, true);
      });
  
      audio.addEventListener('timeupdate', () => {
        if (!audio.duration) return;
        progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
        const mins = Math.floor(audio.currentTime / 60);
        const secs = Math.floor(audio.currentTime % 60).toString().padStart(2, '0');
        currentTimeEl.textContent = `${mins}:${secs}`;
      });
  
      progressContainer.addEventListener('click', (e) => {
        if (!audio.duration) return;
        audio.currentTime = (e.offsetX / progressContainer.clientWidth) * audio.duration;
      });
  
      /* When track ends: fade out, then advance to next */
      audio.addEventListener('ended', () => {
        isPlaying = false;
        syncPlayIcon();
        loadTrack((trackIndex + 1) % tracks.length, true);
      });
  
      syncSoundUI();
      syncPlayIcon();
      loadTrack(0, false);
      updateStageUI();
