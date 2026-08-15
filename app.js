// Forever & Always - Proposal & Love Game Engine
document.addEventListener('DOMContentLoaded', () => {
    // --- STATE VARIABLES ---
    let soundEnabled = true;
    let dodgeCount = 0;
    let recipientName = "Sweetheart";
    let senderName = "Your Secret Admirer";
    let proposalQuestion = "Will You Be Mine Forever?";
    let customSecretMessage = "From the moment you came into my life, every day feels warmer, brighter, and full of joy. You are my favorite thought, my best smile, and my dream come true. Will you hold my hand and walk through life with me?";

    // DOM Elements - Navigation & Setup
    const proposalView = document.getElementById('proposal-view');
    const celebrationView = document.getElementById('celebration-view');
    const yesBtn = document.getElementById('yes-btn');
    const noBtn = document.getElementById('no-btn');
    const noBtnText = document.getElementById('no-btn-text');
    const dodgeBadge = document.getElementById('dodge-badge');
    const dodgeCounter = document.getElementById('dodge-counter');
    const crushNameDisplay = document.getElementById('crush-name-display');
    const questionTextDisplay = document.getElementById('question-text-display');
    const soundBtn = document.getElementById('sound-btn');
    const soundIcon = document.getElementById('sound-icon');
    const mainGameImg = document.getElementById('main-game-img');
    const stepItems = document.querySelectorAll('.step-item');

    // Modal & Customizer Elements
    const customizeBtn = document.getElementById('customize-btn');
    const customizeModal = document.getElementById('customize-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const inputTo = document.getElementById('input-to');
    const inputFrom = document.getElementById('input-from');
    const inputPresetQ = document.getElementById('input-preset-q');
    const inputQuestionCustom = document.getElementById('input-question-custom');
    const inputMessage = document.getElementById('input-message');
    const savePreviewBtn = document.getElementById('save-preview-btn');
    const copyLinkBtn = document.getElementById('copy-link-btn');
    const linkCopiedToast = document.getElementById('link-copied-toast');

    // Celebration DOM Elements
    const receiverNameSpans = document.querySelectorAll('.receiver-name-span');
    const senderNameSpan = document.getElementById('sender-name-span');
    const certSender = document.getElementById('cert-sender');
    const certDate = document.getElementById('cert-date');
    const typewriterLetter = document.getElementById('typewriter-letter');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const replayBtn = document.getElementById('replay-btn');

    // Quotes for dodging No button
    const dodgeTexts = [
        "Nice try! 😜",
        "Wrong button! ❌",
        "Are you sure? 🥺",
        "Think again! 💕",
        "Access Denied! 🔒",
        "Try clicking Yes! 😉",
        "No is not an option! 🚀",
        "You can't escape my love! ❤️",
        "Oops, slipped! 🙈",
        "Dodge master! 🏃💨",
        "Can't touch this! 🎶",
        "Pretty please? 🥺",
        "Look at the Pink Button! 💖",
        "System Error 404! 🤖"
    ];

    // --- WEB AUDIO API SYNTHESIZER ---
    let audioCtx = null;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    function playTone(freq, type, duration, delay = 0) {
        if (!soundEnabled) return;
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
            
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime + delay);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start(audioCtx.currentTime + delay);
            osc.stop(audioCtx.currentTime + delay + duration);
        } catch (e) {
            console.log('Audio error:', e);
        }
    }

    function playDodgeSound() {
        if (!soundEnabled) return;
        playTone(400, 'sine', 0.08, 0);
        playTone(650, 'sine', 0.08, 0.05);
        playTone(900, 'triangle', 0.1, 0.1);
    }

    function playYesClickSound() {
        if (!soundEnabled) return;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => playTone(freq, 'sine', 0.3, idx * 0.1));
    }

    function playHeartPopSound(pitchMultiplier = 1) {
        if (!soundEnabled) return;
        playTone(700 * pitchMultiplier, 'sine', 0.12);
        playTone(1050 * pitchMultiplier, 'triangle', 0.15, 0.04);
    }

    // Toggle Sound Button
    soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
            soundBtn.classList.add('sound-active');
            soundIcon.className = 'fa-solid fa-volume-high';
            playTone(600, 'sine', 0.15);
        } else {
            soundBtn.classList.remove('sound-active');
            soundIcon.className = 'fa-solid fa-volume-xmark';
        }
    });

    // --- URL PARAMETERS DECODER ---
    function parseUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('to')) recipientName = urlParams.get('to');
        if (urlParams.has('from')) senderName = urlParams.get('from');
        if (urlParams.has('q')) proposalQuestion = urlParams.get('q');
        if (urlParams.has('msg')) customSecretMessage = urlParams.get('msg');

        updateDOMWithParams();
    }

    function updateDOMWithParams() {
        crushNameDisplay.textContent = recipientName;
        questionTextDisplay.textContent = proposalQuestion;

        receiverNameSpans.forEach(span => span.textContent = recipientName);
        if (senderNameSpan) senderNameSpan.textContent = senderName;
        if (certSender) certSender.textContent = senderName;

        const today = new Date();
        if (certDate) certDate.textContent = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        // Modal input sync
        inputTo.value = recipientName;
        inputFrom.value = senderName;
        inputMessage.value = customSecretMessage;
    }

    parseUrlParams();

    // --- DODGE "NO" BUTTON MECHANIC ---
    function dodgeNoButton() {
        dodgeCount++;

        dodgeCounter.textContent = dodgeCount;
        dodgeBadge.classList.remove('hidden');

        playDodgeSound();

        const randomText = dodgeTexts[Math.floor(Math.random() * dodgeTexts.length)];
        noBtnText.textContent = randomText;

        const btnWidth = noBtn.offsetWidth || 100;
        const btnHeight = noBtn.offsetHeight || 44;

        const isMobile = window.innerWidth < 650;
        const padding = isMobile ? 15 : 40;

        const minX = padding;
        const minY = isMobile ? 70 : padding; // Keep below navbar on mobile
        const maxX = Math.max(minX, window.innerWidth - btnWidth - padding);
        const maxY = Math.max(minY, window.innerHeight - btnHeight - padding);

        let newX = Math.floor(Math.random() * (maxX - minX + 1)) + minX;
        let newY = Math.floor(Math.random() * (maxY - minY + 1)) + minY;

        noBtn.classList.add('dodging');
        noBtn.style.left = `${newX}px`;
        noBtn.style.top = `${newY}px`;

        const newScale = Math.min(1 + dodgeCount * 0.06, isMobile ? 1.35 : 1.7);
        yesBtn.style.transform = `scale(${newScale})`;
        yesBtn.style.boxShadow = `0 15px 45px rgba(255, 42, 109, ${Math.min(0.5 + dodgeCount * 0.05, 0.95)})`;
    }

    function checkDistanceAndDodge(e) {
        const rect = noBtn.getBoundingClientRect();
        const btnCenterX = rect.left + rect.width / 2;
        const btnCenterY = rect.top + rect.height / 2;

        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);

        if (!clientX || !clientY) return;

        const distance = Math.hypot(clientX - btnCenterX, clientY - btnCenterY);
        const triggerThreshold = 95;

        if (distance < triggerThreshold) {
            dodgeNoButton();
        }
    }

    window.addEventListener('mousemove', checkDistanceAndDodge);
    noBtn.addEventListener('mouseenter', dodgeNoButton);
    noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); dodgeNoButton(); });
    noBtn.addEventListener('click', (e) => { e.preventDefault(); dodgeNoButton(); });

    // --- YES BUTTON CLICK & STAGE 2 UNLOCK ---
    yesBtn.addEventListener('click', () => {
        playYesClickSound();
        triggerConfettiExplosion();

        proposalView.style.opacity = '0';
        proposalView.style.transform = 'scale(0.9)';
        
        setTimeout(() => {
            proposalView.classList.add('hidden');
            celebrationView.classList.remove('hidden');
            celebrationView.style.opacity = '0';
            celebrationView.style.transform = 'scale(0.9)';

            requestAnimationFrame(() => {
                celebrationView.style.opacity = '1';
                celebrationView.style.transform = 'scale(1)';
            });

            updateStepper(2);
            startHeartCatcherGame();
        }, 350);
    });

    function updateStepper(stepNum) {
        stepItems.forEach(item => {
            const step = parseInt(item.getAttribute('data-step'));
            if (step <= stepNum) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    // Confetti explosion helper
    function triggerConfettiExplosion() {
        if (typeof confetti === 'function') {
            const count = 250;
            const defaults = { origin: { y: 0.7 } };

            function fire(particleRatio, opts) {
                confetti({ ...defaults, ...opts, particleCount: Math.floor(count * particleRatio) });
            }

            fire(0.25, { spread: 26, startVelocity: 55, colors: ['#ff2a6d', '#ffd700'] });
            fire(0.2, { spread: 60, colors: ['#ffffff', '#ffb6c1'] });
            fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, colors: ['#ff2a6d', '#9333ea'] });
            fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
            fire(0.1, { spread: 120, startVelocity: 45, colors: ['#ffd700', '#ff0055'] });
        }
    }

    // --- MINI-GAME 1: HEART CATCHER ENGINE ---
    const catcherPlayarea = document.getElementById('catcher-playarea');
    const catcherStartPrompt = document.getElementById('catcher-start-prompt');
    const startCatcherBtn = document.getElementById('start-catcher-btn');
    const catcherScoreDisplay = document.getElementById('catcher-score');
    const catcherCountDisplay = document.getElementById('catcher-count');
    const reasonToast = document.getElementById('reason-toast');
    const reasonToastText = document.getElementById('reason-toast-text');

    let catcherScore = 0;
    let heartsCaught = 0;
    let activeHeartInterval = null;

    const romanticReasons = [
        "Your smile brightens up my darkest days! 💖",
        "Your laugh is my favorite song! 🎵",
        "Every single moment with you is magical! ✨",
        "You make my world colorful & full of joy! 🌈",
        "You are my favorite thought every morning! 💭",
        "I love how warm and cozy you make me feel! 🧸",
        "Your eyes sparkle like the night stars! ⭐",
        "You are my happiest notification! 📱",
        "My heart beats only for you! 💓",
        "Forever is not long enough with you! ♾️"
    ];

    startCatcherBtn.addEventListener('click', startHeartCatcherGame);

    function startHeartCatcherGame() {
        catcherScore = 0;
        heartsCaught = 0;
        catcherScoreDisplay.textContent = "0 / 1000";
        catcherCountDisplay.textContent = "0 / 10";
        catcherStartPrompt.classList.add('hidden');
        reasonToast.classList.add('hidden');

        // Clear existing hearts
        const oldHearts = catcherPlayarea.querySelectorAll('.catcher-heart-btn');
        oldHearts.forEach(h => h.remove());

        // Spawn hearts loop
        if (activeHeartInterval) clearInterval(activeHeartInterval);
        activeHeartInterval = setInterval(spawnCatcherHeart, 900);
        spawnCatcherHeart();
    }

    function spawnCatcherHeart() {
        if (heartsCaught >= 10) {
            clearInterval(activeHeartInterval);
            return;
        }

        const heartBtn = document.createElement('button');
        heartBtn.className = 'catcher-heart-btn';
        heartBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';

        const areaWidth = catcherPlayarea.clientWidth - 50;
        const areaHeight = catcherPlayarea.clientHeight - 50;

        const startX = Math.random() * areaWidth;
        const startY = Math.random() * areaHeight;

        heartBtn.style.left = `${startX}px`;
        heartBtn.style.top = `${startY}px`;

        heartBtn.addEventListener('click', () => {
            heartsCaught++;
            catcherScore += 100;
            catcherScoreDisplay.textContent = `${catcherScore} / 1000`;
            catcherCountDisplay.textContent = `${heartsCaught} / 10`;

            playHeartPopSound(1 + heartsCaught * 0.05);

            // Toast love reason
            const reason = romanticReasons[(heartsCaught - 1) % romanticReasons.length];
            reasonToastText.textContent = reason;
            reasonToast.classList.remove('hidden');

            // Floating mini confetti
            if (typeof confetti === 'function') {
                confetti({ particleCount: 15, spread: 40, origin: { y: 0.6 } });
            }

            heartBtn.remove();

            if (heartsCaught >= 10) {
                clearInterval(activeHeartInterval);
                setTimeout(onHeartCatcherComplete, 600);
            }
        });

        catcherPlayarea.appendChild(heartBtn);

        // Auto remove heart after 3 seconds if unclicked
        setTimeout(() => {
            if (heartBtn.parentNode) heartBtn.remove();
        }, 3200);
    }

    function onHeartCatcherComplete() {
        triggerConfettiExplosion();
        playYesClickSound();
        updateStepper(3);

        catcherPlayarea.innerHTML = `
            <div class="catcher-instructions">
                <i class="fa-solid fa-trophy" style="font-size: 3rem; color: #ffd700;"></i>
                <h3>LEVEL 1 COMPLETE! 🎉</h3>
                <p>Love Score: <b>1000 / 1000 (100% Perfect Match)</b></p>
                <p>Stage 2: <b>Destiny Wheel Unlocked!</b> Click below to spin!</p>
                <button id="go-to-wheel-btn" class="btn btn-yes btn-sm mt-2">
                    <i class="fa-solid fa-dharmachakra"></i> Play Stage 2: Destiny Wheel 🎡
                </button>
            </div>
        `;

        document.getElementById('go-to-wheel-btn').addEventListener('click', () => {
            switchTab('tab-wheel');
        });
    }

    // --- MINI-GAME 2: CANVAS WHEEL OF ROMANTIC DESTINY ---
    const wheelCanvas = document.getElementById('wheel-canvas');
    const wheelCtx = wheelCanvas ? wheelCanvas.getContext('2d') : null;
    const spinWheelBtn = document.getElementById('spin-wheel-btn');
    const wheelResultCard = document.getElementById('wheel-result-card');
    const wheelPrizeTitle = document.getElementById('wheel-prize-title');
    const wheelPrizeDesc = document.getElementById('wheel-prize-desc');

    const prizes = [
        { label: "1,000 Kisses", color: "#ff2a6d", desc: "Redeemable anytime for endless warm kisses! 🌹" },
        { label: "Pizza & Movie Night", color: "#9333ea", desc: "Cozy blanket fort, popcorn & favorite movies! 🍕" },
        { label: "Weekend Getaway", color: "#22c55e", desc: "Secret surprise trip to a beautiful destination! ✈️" },
        { label: "Royalty Day Pass", color: "#eab308", desc: "You get treated like absolute royalty all day! 👑" },
        { label: "Unlimited Ice Cream", color: "#ec4899", desc: "Valid for any ice cream flavor, anytime! 🍦" },
        { label: "Forever Hand-in-Hand", color: "#3b82f6", desc: "Lifetime pass to hold hands through everything! 💖" }
    ];

    let startAngle = 0;
    const arc = Math.PI / (prizes.length / 2);
    let spinTimeout = null;
    let spinAngleStart = 10;
    let spinTime = 0;
    let spinTimeTotal = 0;

    function drawWheel() {
        if (!wheelCtx) return;
        const outsideRadius = 160;
        const textRadius = 110;
        const insideRadius = 40;

        wheelCtx.clearRect(0, 0, 340, 340);

        for (let i = 0; i < prizes.length; i++) {
            const angle = startAngle + i * arc;
            wheelCtx.fillStyle = prizes[i].color;

            wheelCtx.beginPath();
            wheelCtx.arc(170, 170, outsideRadius, angle, angle + arc, false);
            wheelCtx.arc(170, 170, insideRadius, angle + arc, angle, true);
            wheelCtx.stroke();
            wheelCtx.fill();

            wheelCtx.save();
            wheelCtx.fillStyle = "#ffffff";
            wheelCtx.font = "bold 13px Outfit, sans-serif";
            wheelCtx.translate(170 + Math.cos(angle + arc / 2) * textRadius, 170 + Math.sin(angle + arc / 2) * textRadius);
            wheelCtx.rotate(angle + arc / 2 + Math.PI / 2);
            const text = prizes[i].label;
            wheelCtx.fillText(text, -wheelCtx.measureText(text).width / 2, 0);
            wheelCtx.restore();
        }
    }

    if (wheelCanvas) drawWheel();

    if (spinWheelBtn) {
        spinWheelBtn.addEventListener('click', () => {
            spinAngleStart = Math.random() * 10 + 10;
            spinTime = 0;
            spinTimeTotal = Math.random() * 3000 + 4000;
            rotateWheel();
            spinWheelBtn.disabled = true;
        });
    }

    function rotateWheel() {
        spinTime += 30;
        if (spinTime >= spinTimeTotal) {
            stopRotateWheel();
            return;
        }
        const spinAngle = spinAngleStart - easeOut(spinTime, 0, spinAngleStart, spinTimeTotal);
        startAngle += (spinAngle * Math.PI / 180);
        drawWheel();

        if (soundEnabled && Math.floor(spinTime) % 180 === 0) playTone(800, 'sine', 0.05);

        spinTimeout = setTimeout(rotateWheel, 30);
    }

    function stopRotateWheel() {
        clearTimeout(spinTimeout);
        const degrees = startAngle * 180 / Math.PI + 90;
        const arcd = arc * 180 / Math.PI;
        const index = Math.floor((360 - degrees % 360) / arcd);
        const winningPrize = prizes[index];

        wheelPrizeTitle.textContent = winningPrize.label;
        wheelPrizeDesc.textContent = winningPrize.desc;
        wheelResultCard.classList.remove('hidden');

        playYesClickSound();
        triggerConfettiExplosion();
        updateStepper(4);
        spinWheelBtn.disabled = false;
    }

    function easeOut(t, b, c, d) {
        const ts = (t /= d) * t;
        const tc = ts * t;
        return b + c * (tc + -3 * ts + 3 * t);
    }

    // --- MINI-GAME 3: DREAM DATE STORY MODE ---
    const sceneryCards = document.querySelectorAll('.scenery-card');
    const activityChips = document.querySelectorAll('.activity-chip');
    const storySummaryText = document.getElementById('story-summary-text');
    const lockStoryBtn = document.getElementById('lock-story-btn');

    let selectedScenery = "Fairytale Lantern Night";
    let selectedActivity = "Slow Dancing Under The Stars";

    sceneryCards.forEach(card => {
        card.addEventListener('click', () => {
            sceneryCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');

            selectedScenery = card.getAttribute('data-name');
            const bgImage = card.getAttribute('data-bg');
            if (mainGameImg) mainGameImg.src = bgImage;

            updateStorySummary();
            if (soundEnabled) playTone(650, 'sine', 0.08);
        });
    });

    activityChips.forEach(chip => {
        chip.addEventListener('click', () => {
            activityChips.forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');

            selectedActivity = chip.getAttribute('data-act');
            updateStorySummary();
            if (soundEnabled) playTone(750, 'sine', 0.08);
        });
    });

    function updateStorySummary() {
        storySummaryText.innerHTML = `A romantic <b>${selectedScenery}</b> filled with <b>${selectedActivity}</b>! 💕`;
    }

    if (lockStoryBtn) {
        lockStoryBtn.addEventListener('click', () => {
            updateStepper(5);
            triggerConfettiExplosion();
            playYesClickSound();

            switchTab('tab-certificate');
        });
    }

    // --- TYPEWRITER LOVE LETTER ENGINE ---
    function startTypewriterLetter() {
        typewriterLetter.innerHTML = '';
        let index = 0;

        function typeChar() {
            if (index < customSecretMessage.length) {
                typewriterLetter.innerHTML += customSecretMessage.charAt(index);
                index++;
                setTimeout(typeChar, 25);
            }
        }
        typeChar();
    }

    // --- TAB SWITCHER HELPER ---
    function switchTab(tabId) {
        tabBtns.forEach(b => {
            if (b.getAttribute('data-tab') === tabId) b.classList.add('active');
            else b.classList.remove('active');
        });

        tabContents.forEach(c => {
            if (c.id === tabId) c.classList.add('active');
            else c.classList.remove('active');
        });

        if (tabId === 'tab-letter') startTypewriterLetter();
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            switchTab(targetTab);
            if (soundEnabled) playTone(500, 'sine', 0.08);
        });
    });

    // Replay proposal & game
    replayBtn.addEventListener('click', () => {
        dodgeCount = 0;
        dodgeCounter.textContent = '0';
        dodgeBadge.classList.add('hidden');
        noBtn.classList.remove('dodging');
        noBtn.style.position = '';
        noBtn.style.left = '';
        noBtn.style.top = '';
        noBtnText.textContent = 'No 🙈';
        yesBtn.style.transform = 'scale(1)';

        celebrationView.classList.add('hidden');
        proposalView.classList.remove('hidden');
        proposalView.style.opacity = '1';
        proposalView.style.transform = 'scale(1)';
        updateStepper(1);
    });

    // --- CUSTOMIZER MODAL ---
    customizeBtn.addEventListener('click', () => customizeModal.classList.remove('hidden'));
    closeModalBtn.addEventListener('click', () => customizeModal.classList.add('hidden'));

    inputPresetQ.addEventListener('change', () => {
        if (inputPresetQ.value === 'custom') inputQuestionCustom.classList.remove('hidden');
        else inputQuestionCustom.classList.add('hidden');
    });

    savePreviewBtn.addEventListener('click', () => {
        recipientName = inputTo.value.trim() || "Sweetheart";
        senderName = inputFrom.value.trim() || "Your Love";

        if (inputPresetQ.value === 'custom') proposalQuestion = inputQuestionCustom.value.trim() || "Will You Be Mine?";
        else proposalQuestion = inputPresetQ.value;

        if (inputMessage.value.trim()) customSecretMessage = inputMessage.value.trim();

        updateDOMWithParams();
        customizeModal.classList.add('hidden');
        if (soundEnabled) playTone(700, 'sine', 0.15);
    });

    copyLinkBtn.addEventListener('click', () => {
        const currentTo = inputTo.value.trim() || recipientName;
        const currentFrom = inputFrom.value.trim() || senderName;
        let currentQ = inputPresetQ.value;
        if (currentQ === 'custom') currentQ = inputQuestionCustom.value.trim() || proposalQuestion;
        const currentMsg = inputMessage.value.trim() || customSecretMessage;

        const baseUrl = window.location.origin + window.location.pathname;
        const shareUrl = `${baseUrl}?to=${encodeURIComponent(currentTo)}&from=${encodeURIComponent(currentFrom)}&q=${encodeURIComponent(currentQ)}&msg=${encodeURIComponent(currentMsg)}`;

        navigator.clipboard.writeText(shareUrl).then(() => {
            linkCopiedToast.classList.remove('hidden');
            setTimeout(() => linkCopiedToast.classList.add('hidden'), 3500);
        }).catch(err => {
            prompt("Copy this shareable proposal link:", shareUrl);
        });
    });

    // --- BACKGROUND CANVAS SPARKLES ---
    const bgCanvas = document.getElementById('bg-canvas');
    const ctx = bgCanvas.getContext('2d');
    let stars = [];

    function resizeCanvas() {
        bgCanvas.width = window.innerWidth;
        bgCanvas.height = window.innerHeight;
        initStars();
    }

    function initStars() {
        stars = [];
        const numStars = Math.floor((window.innerWidth * window.innerHeight) / 9000);
        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * bgCanvas.width,
                y: Math.random() * bgCanvas.height,
                radius: Math.random() * 1.8 + 0.5,
                alpha: Math.random(),
                speed: Math.random() * 0.02 + 0.005
            });
        }
    }

    function animateStars() {
        ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        stars.forEach(star => {
            star.alpha += star.speed;
            if (star.alpha > 1 || star.alpha < 0) star.speed = -star.speed;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 182, 193, ${Math.abs(star.alpha)})`;
            ctx.fill();
        });
        requestAnimationFrame(animateStars);
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    animateStars();

    // DOM Floating Hearts Spawner
    const heartsContainer = document.getElementById('hearts-container');
    function spawnFloatingHeart() {
        const heart = document.createElement('div');
        heart.className = 'floating-heart';
        heart.innerHTML = '<i class="fa-solid fa-heart"></i>';
        
        const size = Math.random() * 1.5 + 0.8;
        const left = Math.random() * 100;
        const duration = Math.random() * 6 + 6;

        heart.style.left = `${left}%`;
        heart.style.fontSize = `${size}rem`;
        heart.style.animationDuration = `${duration}s`;

        heartsContainer.appendChild(heart);
        setTimeout(() => heart.remove(), duration * 1000);
    }

    setInterval(spawnFloatingHeart, 900);
});
