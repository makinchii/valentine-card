// FILE: valentine-card/script.js

// =========================================================
// 1. UTILITY FUNCTIONS & GLOBALS
// =========================================================
let heartInterval = null;

function getParams() {
  const p = new URLSearchParams(window.location.search);
  return {
    to: (p.get("to") || "you").trim(),
    from: (p.get("from") || "Your Valentine").trim(),
    msg: (p.get("msg") || "You make my world brighter.").trim(),
    finalFrom: (p.get("finalFrom") || "Someone who adores you").trim(),
    finalTitle: (p.get("finalTitle") || "Yay! ✨").trim(),
    finalMessage: (p.get("finalMessage") || "I'm the luckiest person in the world! I can't wait to spend Valentine's Day with you.").trim()
  };
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function showInside(show) {
  const inside = document.getElementById("inside");
  const front = document.getElementById("front");
  if (!inside || !front) return;

  inside.setAttribute("aria-hidden", String(!show));
  front.setAttribute("aria-hidden", String(show));
  inside.style.display = show ? "grid" : "none";
  front.style.display = show ? "none" : "grid";
}

// =========================================================
// 2. PARTICLE EFFECTS (HEARTS & CONFETTI)
// =========================================================
function spawnHeart() {
  const container = document.body;
  if (!container) return;

  const heart = document.createElement("div");
  const type = Math.floor(Math.random() * 3) + 1;
  heart.className = `heart-particle type-${type}`;

  const angle = Math.random() * Math.PI * 2;
  const distance = 450 + Math.random() * 500;
  const tx = Math.cos(angle) * distance;
  const ty = Math.sin(angle) * distance;
  const rot = Math.random() * 720 - 360;
  const dur = 3 + Math.random() * 2;
  const scale = 0.6 + Math.random() * 1.5;
  const blurAmount = (distance / 300).toFixed(1);

  heart.style.setProperty("--p-tx", `${tx}px`);
  heart.style.setProperty("--p-ty", `${ty}px`);
  heart.style.setProperty("--p-rot", `${rot}deg`);
  heart.style.setProperty("--p-dur", `${dur}s`);
  heart.style.setProperty("--p-scale", scale);
  heart.style.setProperty("--p-blur", `${blurAmount}px`);

  container.appendChild(heart);
  setTimeout(() => heart.remove(), dur * 1000);
}

function startHearts() {
  for (let i = 0; i < 15; i++) spawnHeart();
  heartInterval = setInterval(() => {
    for (let i = 0; i < 3; i++) spawnHeart();
  }, 100);
}

function stopHearts() {
  if (heartInterval) clearInterval(heartInterval);
  heartInterval = null;
}

function triggerConfetti() {
  const colors = ['#ff7ab8', '#ff5ca0', '#ff3f8f', '#ffd0e8', '#ffffff', '#ffeb3b'];
  for (let i = 0; i < 250; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti-particle';
    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.width = (Math.random() * 10 + 5) + 'px';
    confetti.style.height = (Math.random() * 10 + 5) + 'px';

    const fallDur = 3 + Math.random() * 4;
    const delay = Math.random() * 2;
    confetti.style.animationDuration = `${fallDur}s`;
    confetti.style.animationDelay = `${delay}s`;
    confetti.style.opacity = Math.random();

    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), (fallDur + delay) * 1000);
  }
}

// =========================================================
// 3. MAIN APPLICATION LOGIC
// =========================================================
function main() {
  // --- Cache DOM Elements ---
  const DOM = {
    envelope: document.getElementById("envelope"),
    envelopeWrap: document.querySelector(".envelope-wrap"),
    replayBtn: document.getElementById("replay"),
    video: document.getElementById("disintegrate-video"),
    sadContainer: document.getElementById("sad-gif-container"),
    sayonaraContainer: document.getElementById("sayonara-container"),
    audio: {
      yay: document.getElementById("snd-yay"),
      no: document.getElementById("snd-disintegrate"),
      sayonara: document.getElementById("snd-sayonara"),
      bg: document.getElementById("bg-music")
    }
  };

  // --- Initialize State & Text ---
  let currentStage = 0;
  let isAnimating = false;
  const params = getParams();

  setText("toName", params.to);
  setText("toName2", params.to);
  setText("toName3", params.to);
  setText("fromName", params.from);
  setText("fromName2", params.from);
  setText("message", params.msg);
  setText("messagePreview", params.msg.length > 80 ? `${params.msg.slice(0, 77)}…` : params.msg);

  // --- Sequences ---
  const handleYes = () => {
    if (DOM.audio.bg) DOM.audio.bg.pause();

    if (DOM.audio.yay) {
      DOM.audio.yay.currentTime = 0;
      DOM.audio.yay.play();
    }

    setText("finalTitle", params.finalTitle);
    setText("finalMessage", params.finalMessage);
    setText("finalFrom", params.finalFrom);

    triggerConfetti();
    stopHearts();
    startHearts();

    DOM.envelope.classList.remove("stage-2");
    DOM.envelope.classList.add("stage-3");
    currentStage = 3;

    setTimeout(() => showInside(true), 600);
  };


  const handleNo = () => {
    if (DOM.audio.bg) DOM.audio.bg.pause();
    if (DOM.audio.no) {
      DOM.audio.no.currentTime = 0;
      DOM.audio.no.play();
    }

    if (DOM.envelopeWrap) {
      DOM.envelopeWrap.style.opacity = '0';
      DOM.envelopeWrap.style.transform = 'scale(0.9)';
      DOM.envelopeWrap.style.pointerEvents = 'none';
    }

    if (DOM.sadContainer) {
      DOM.sadContainer.style.display = 'flex';
      DOM.sadContainer.style.opacity = '1';
      DOM.sadContainer.style.animation = 'fadeInMessage 0.8s ease forwards';
    }

    if (DOM.video) {
      DOM.video.currentTime = 0;
      DOM.video.play();
    }

    stopHearts();
  };

  const resetCard = (e) => {
    e?.stopPropagation?.();
    stopHearts();

    // 1. Clear Particles
    document.querySelectorAll('.heart-particle, .confetti-particle').forEach(h => h.remove());

    // 2. Reset Envelope Stage
    currentStage = 0;
    DOM.envelope?.classList.remove("stage-1", "stage-2", "stage-3");

    // 3. Stop all Media
    Object.values(DOM.audio).forEach(snd => {
      if (snd) { snd.pause(); snd.currentTime = 0; }
    });
    if (DOM.video) { DOM.video.pause(); DOM.video.currentTime = 0; }

    // 4. Reset Hidden/Shown Containers
    if (DOM.sayonaraContainer) {
      DOM.sayonaraContainer.style.display = 'none';
      DOM.sayonaraContainer.style.opacity = '0';
    }
    if (DOM.sadContainer) {
      DOM.sadContainer.style.opacity = '1';
      DOM.sadContainer.style.display = 'none';
      DOM.sadContainer.style.animation = 'none';
    }
    if (DOM.envelopeWrap) {
      DOM.envelopeWrap.style.opacity = '1';
      DOM.envelopeWrap.style.transform = 'scale(1)';
      DOM.envelopeWrap.style.pointerEvents = 'auto';
    }

    if (DOM.audio.bg) {
    DOM.audio.bg.pause();
    DOM.audio.bg.currentTime = 0;
    }

    showInside(false);
  };

  // --- Event Listeners ---

  // Envelope Stages
  const handleEnvelopeClick = (e) => {
  if (!DOM.envelope || isAnimating) return;
  e.stopPropagation();

  if (currentStage === 0) {
    // Start Background Music on first interaction
    if (DOM.audio.bg) {
      DOM.audio.bg.volume = 0.5; // Optional: lower volume so SFX pop more
      DOM.audio.bg.play().catch(err => console.log("Audio play blocked until interaction."));
    }

    DOM.envelope.classList.add("stage-1");
    startHearts();
    currentStage = 1;

    } else if (currentStage === 1) {
      isAnimating = true;
      DOM.envelope.classList.add("stage-2");
      stopHearts();
      currentStage = 2;
      setTimeout(() => { isAnimating = false; }, 600);
    }
  };

  DOM.envelope?.addEventListener("click", handleEnvelopeClick);
  DOM.envelope?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleEnvelopeClick(e);
    }
  });

  // Choice Buttons
  document.querySelectorAll('.btn-choice').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const choice = btn.getAttribute('data-choice');
      if (choice === 'yes') handleYes();
      if (choice === 'no') handleNo();
    });
  });

  // Replay Button
  DOM.replayBtn?.addEventListener("click", resetCard);

  // Video End Sequence (Trigger Sayonara)
  if (DOM.video) {
    DOM.video.onended = () => {
      DOM.sadContainer.style.transition = 'opacity 1s ease';
      DOM.sadContainer.style.opacity = '0';

      setTimeout(() => {
        DOM.sadContainer.style.display = 'none';

        if (DOM.sayonaraContainer) {
          DOM.sayonaraContainer.style.display = 'flex';
          DOM.sayonaraContainer.style.opacity = '0';
          void DOM.sayonaraContainer.offsetWidth; // Force Reflow
          DOM.sayonaraContainer.style.transition = 'opacity 1s ease';
          DOM.sayonaraContainer.style.opacity = '1';
        }

        if (DOM.audio.sayonara) DOM.audio.sayonara.play();
      }, 1000);
    };
  }

  // Initial Setup
  showInside(false);
}

document.addEventListener("DOMContentLoaded", main);