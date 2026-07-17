// State Management
let currentSection = 'home';

// Typewriter messages for Splash Screen
const introMessages = [
    "Some days are special... 🌟",
    "But today is the most beautiful of them all... ✨",
    "For a sister who brings laughter, dancing, and endless love to our family... 💖",
    "Happy 13th Birthday to our dearest Mistu! 🎂🎉",
    "Here is a journey of memories created just for you..."
];

// Document Elements
const splashScreen = document.getElementById('splash-screen');
const appContainer = document.getElementById('app-container');
const typewriterContainer = document.getElementById('typewriter-text');
const btnBegin = document.getElementById('btn-begin');
const musicToggle = document.getElementById('music-toggle');
const bgMusic = document.getElementById('bg-music');

// Initialize Typewriter Effect on Splash Screen
let messageIndex = 0;
let charIndex = 0;
let isDeleting = false;
let currentMessage = '';

function typeWriter() {
    const fullMessage = introMessages[messageIndex];
    
    if (!isDeleting) {
        currentMessage = fullMessage.substring(0, charIndex + 1);
        charIndex++;
    } else {
        currentMessage = fullMessage.substring(0, charIndex - 1);
        charIndex--;
    }
    
    typewriterContainer.innerHTML = currentMessage + '<span class="typewriter-cursor">|</span>';
    
    let typingSpeed = 70;
    if (isDeleting) typingSpeed = 35;
    
    if (!isDeleting && charIndex === fullMessage.length) {
        // Pause at end of sentence
        typingSpeed = 2200;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        messageIndex++;
        typingSpeed = 500;
        
        // When all messages are finished, show the button
        if (messageIndex === introMessages.length) {
            typewriterContainer.innerHTML = "Are you ready to explore, Mistu? 💫";
            btnBegin.classList.remove('hidden');
            btnBegin.classList.add('congrats-anim');
            return;
        }
    }
    
    setTimeout(typeWriter, typingSpeed);
}

// Start Typewriter on window load
window.addEventListener('load', () => {
    typeWriter();
    initFireworks();
});

// Splash transition to main screen
btnBegin.addEventListener('click', () => {
    // Fade out splash screen
    splashScreen.classList.remove('active');
    setTimeout(() => {
        splashScreen.classList.add('hidden');
        
        // Show app container with fade in
        appContainer.classList.remove('hidden');
        setTimeout(() => {
            appContainer.classList.add('active');
            // Show music toggle
            musicToggle.classList.remove('hidden');
        }, 50);
    }, 800);

    // Try playing background audio if user interacts
    try {
        bgMusic.volume = 0.3;
        bgMusic.play().then(() => {
            document.querySelector('.icon-mute').classList.add('hidden');
            document.querySelector('.icon-play').classList.remove('hidden');
        }).catch(err => {
            console.log("Audio autoplay blocked, toggle manually");
        });
    } catch(e) {}
});

// Music Toggle Logic
musicToggle.addEventListener('click', () => {
    const playIcon = document.querySelector('.icon-play');
    const muteIcon = document.querySelector('.icon-mute');
    
    if (bgMusic.paused) {
        bgMusic.play();
        playIcon.classList.remove('hidden');
        muteIcon.classList.add('hidden');
    } else {
        bgMusic.pause();
        playIcon.classList.add('hidden');
        muteIcon.classList.remove('hidden');
    }
});

// View Navigation Logic
const views = {
    home: document.getElementById('home-view'),
    about: document.getElementById('about-section'),
    timeline: document.getElementById('timeline-section'),
    gift: document.getElementById('gift-section'),
    gallery: document.getElementById('gallery-section'),
    hbd: document.getElementById('hbd-section')
};

function switchView(targetViewId) {
    // Close profile modal if open
    closeProfileModal();
    
    // Hide current view
    Object.keys(views).forEach(key => {
        views[key].classList.remove('active');
    });
    
    // Switch state
    currentSection = targetViewId;
    
    // Show new view
    setTimeout(() => {
        views[targetViewId].classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Specific trigger for timeline reveal items when entering timeline
        if (targetViewId === 'timeline') {
            checkTimelineReveal();
        }
    }, 200);
}

// Bind Navigation Card Clicks (Dashboard box buttons)
document.getElementById('btn-about').addEventListener('click', () => switchView('about'));
document.getElementById('btn-timeline').addEventListener('click', () => switchView('timeline'));
document.getElementById('btn-gift').addEventListener('click', () => switchView('gift'));
document.getElementById('btn-gallery').addEventListener('click', () => switchView('gallery'));
document.getElementById('btn-hbd').addEventListener('click', () => switchView('hbd'));

// Bind Bottom Navigation buttons
document.querySelectorAll('.btn-home').forEach(btn => {
    btn.addEventListener('click', () => switchView('home'));
});

document.querySelectorAll('.btn-prev').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const prevTarget = e.currentTarget.getAttribute('data-prev');
        switchView(prevTarget);
    });
});

document.querySelectorAll('.btn-next').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const nextTarget = e.currentTarget.getAttribute('data-next');
        switchView(nextTarget);
    });
});

// ==========================================
// Image Error Fallbacks
// ==========================================
// Generates beautiful gradients with appropriate icons/emojis when images are missing
function handleImageError(imgElement) {
    const parent = imgElement.parentElement;
    
    // Determine context based on alternate text or folder
    const altText = imgElement.alt || '';
    const src = imgElement.getAttribute('src') || '';
    let emoji = '💖';
    
    if (src.includes('profile')) {
        emoji = '👑';
    } else if (src.includes('timeline')) {
        emoji = '📸';
    } else if (src.includes('gallery')) {
        emoji = '🌟';
        // Add specific icons depending on gallery caption
        if (altText.includes('Dance')) emoji = '💃';
        if (altText.includes('Traditional') || altText.includes('Princess')) emoji = '👸';
        if (altText.includes('Smile')) emoji = '😊';
        if (altText.includes('Giggle')) emoji = '😆';
        if (altText.includes('Treasure')) emoji = '💎';
        if (altText.includes('Celebrate') || altText.includes('Birthday')) emoji = '🎂';
    }
    
    // Create placeholder replacement
    const placeholder = document.createElement('div');
    placeholder.className = 'image-placeholder';
    placeholder.innerHTML = `
        <div class="image-placeholder-emoji">${emoji}</div>
        <div class="image-placeholder-text">Photo coming soon...</div>
    `;
    
    // Replace image element in parent
    parent.appendChild(placeholder);
    imgElement.style.display = 'none';
}

// Global hook for onerror handlers defined in HTML
window.handleImageError = handleImageError;

// ==========================================
// Profile Modal Logic
// ==========================================
const profileTrigger = document.getElementById('profile-trigger');
const profileModal = document.getElementById('profile-modal');
const profileCloseBtn = document.getElementById('profile-close-btn');
const profileModalBack = document.getElementById('profile-modal-back');

profileTrigger.addEventListener('click', openProfileModal);
profileCloseBtn.addEventListener('click', closeProfileModal);
profileModalBack.addEventListener('click', closeProfileModal);

// Close modal if user clicks outside of modal card
profileModal.addEventListener('click', (e) => {
    if (e.target === profileModal) {
        closeProfileModal();
    }
});

function openProfileModal() {
    profileModal.classList.remove('hidden');
    setTimeout(() => {
        profileModal.classList.add('active');
    }, 50);
}

function closeProfileModal() {
    profileModal.classList.remove('active');
    setTimeout(() => {
        profileModal.classList.add('hidden');
    }, 400);
}

// ==========================================
// Gallery Lightbox Logic
// ==========================================
const lightboxModal = document.getElementById('lightbox-modal');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');

function openLightbox(src, captionText) {
    // Check if the image source exists or was replaced by placeholder
    // Find the matching card's image
    const cards = document.querySelectorAll('.gallery-card');
    let usePlaceholder = false;
    let placeholderEmoji = '🌟';

    for(let card of cards) {
        const img = card.querySelector('img');
        if(img && img.getAttribute('src') === src && img.style.display === 'none') {
            usePlaceholder = true;
            const emojiDiv = card.querySelector('.image-placeholder-emoji');
            if(emojiDiv) placeholderEmoji = emojiDiv.innerText;
            break;
        }
    }

    if (usePlaceholder) {
        // If image errored, show a large colored placeholder inside lightbox
        lightboxImg.style.display = 'none';
        
        let placeholderDiv = lightboxModal.querySelector('.lightbox-placeholder');
        if (!placeholderDiv) {
            placeholderDiv = document.createElement('div');
            placeholderDiv.className = 'lightbox-placeholder';
            lightboxImg.parentNode.insertBefore(placeholderDiv, lightboxImg);
        }
        placeholderDiv.style.display = 'flex';
        placeholderDiv.style.width = '300px';
        placeholderDiv.style.height = '300px';
        placeholderDiv.style.borderRadius = '16px';
        placeholderDiv.style.background = 'linear-gradient(135deg, var(--accent-pink), var(--accent-purple))';
        placeholderDiv.style.display = 'flex';
        placeholderDiv.style.flexDirection = 'column';
        placeholderDiv.style.justifyContent = 'center';
        placeholderDiv.style.alignItems = 'center';
        placeholderDiv.style.color = '#fff';
        placeholderDiv.style.fontSize = '1.2rem';
        placeholderDiv.style.fontWeight = 'bold';
        placeholderDiv.innerHTML = `<span style="font-size: 6rem; margin-bottom: 10px;">${placeholderEmoji}</span>Mistu's Photo`;
    } else {
        // Show actual image
        const pDiv = lightboxModal.querySelector('.lightbox-placeholder');
        if (pDiv) pDiv.style.display = 'none';
        lightboxImg.style.display = 'block';
        lightboxImg.src = src;
    }
    
    lightboxCaption.innerText = captionText;
    lightboxModal.classList.remove('hidden');
    setTimeout(() => {
        lightboxModal.classList.add('active');
    }, 50);
}

function closeLightbox() {
    lightboxModal.classList.remove('active');
    setTimeout(() => {
        lightboxModal.classList.add('hidden');
    }, 400);
}

window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;

// ==========================================
// Timeline Scroll Reveal Animation
// ==========================================
function checkTimelineReveal() {
    const items = document.querySelectorAll('.reveal-item');
    const triggerBottom = window.innerHeight * 0.85;

    items.forEach(item => {
        const itemTop = item.getBoundingClientRect().top;
        if (itemTop < triggerBottom) {
            item.classList.add('revealed');
        } else {
            item.classList.remove('revealed');
        }
    });
}

// Listen to scrolls when in timeline section
window.addEventListener('scroll', () => {
    if (currentSection === 'timeline') {
        checkTimelineReveal();
    }
});

// ==========================================
// Interactive 3D Gift Box Logic
// ==========================================
const giftBox = document.getElementById('gift-box-interactive');
const letterScroll = document.getElementById('letter-scroll');
let isGiftOpened = false;

giftBox.addEventListener('click', () => {
    if (isGiftOpened) return;
    
    isGiftOpened = true;
    giftBox.classList.add('unwrapping');
    
    // Play wrap sounds if loaded
    try {
        const wrapSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-200.wav');
        wrapSound.volume = 0.5;
        wrapSound.play();
    } catch(e){}

    setTimeout(() => {
        // Remove shake, trigger lid flying and fade box
        giftBox.classList.remove('unwrapping');
        giftBox.classList.add('opened');
        
        // Trigger large explosion of confetti
        createFireworksExplosion(window.innerWidth / 2, window.innerHeight / 2, 80);
        
        // Show letter with scroll reveal
        setTimeout(() => {
            giftBox.classList.add('hidden');
            letterScroll.classList.remove('hidden');
            setTimeout(() => {
                letterScroll.classList.add('show');
            }, 50);
        }, 600);
    }, 1500);
});

// ==========================================
// Birthday Cake Candle Blowing Logic
// ==========================================
const candles = [
    document.getElementById('candle-1'),
    document.getElementById('candle-2'),
    document.getElementById('candle-3')
];
const cakeInstruction = document.getElementById('cake-instruction');
const congratsMsg = document.getElementById('congrats-message');
const cakeWrapper = document.getElementById('birthday-cake');

let blownCount = 0;

candles.forEach(candle => {
    candle.addEventListener('click', (e) => {
        if (candle.classList.contains('blown-out')) return;
        
        // Blow out candle
        candle.classList.remove('flame-on');
        candle.classList.add('blown-out');
        blownCount++;
        
        // Play puff sound
        try {
            const puffSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-200.wav');
            puffSound.volume = 0.4;
            puffSound.play();
        } catch(e){}

        // Trigger small smoke particle splash
        const rect = candle.getBoundingClientRect();
        createFireworksExplosion(rect.left + rect.width/2, rect.top, 15);

        // Check if all are blown
        if (blownCount === candles.length) {
            triggerMegaCelebration();
        }
    });
});

let celebrationInterval = null;

function triggerMegaCelebration() {
    cakeInstruction.classList.add('hidden');
    congratsMsg.classList.remove('hidden');
    
    // Scale cake slightly
    cakeWrapper.style.transform = 'scale(1.05)';
    
    // Play celebratory sound
    try {
        const celebrationSound = new Audio('https://assets.mixkit.co/active_storage/sfx/2018/2018-200.wav');
        celebrationSound.volume = 0.6;
        celebrationSound.play();
    } catch(e){}

    // Continuous fireworks/confetti
    if (celebrationInterval) clearInterval(celebrationInterval);
    
    // Firework bursts at random spots
    celebrationInterval = setInterval(() => {
        if (currentSection !== 'hbd') {
            clearInterval(celebrationInterval);
            celebrationInterval = null;
            return;
        }
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * (window.innerHeight * 0.6);
        createFireworksExplosion(x, y, 40);
    }, 600);

    // Initial big burst
    createFireworksExplosion(window.innerWidth / 2, window.innerHeight * 0.4, 100);
}

// Stop interval when leaving HBD view
views.hbd.addEventListener('transitionend', () => {
    if (currentSection !== 'hbd' && celebrationInterval) {
        clearInterval(celebrationInterval);
        celebrationInterval = null;
    }
});

// ==========================================
// Canvas Particle Engine (Fireworks & Confetti)
// ==========================================
const canvas = document.getElementById('fireworks-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function initFireworks() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    requestAnimationFrame(updateParticles);
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        
        // Random angle and speed
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        this.gravity = 0.12;
        this.friction = 0.96;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.01;
        this.size = Math.random() * 3 + 2;
    }

    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        
        this.x += this.vx;
        this.y += this.vy;
        
        this.alpha -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.restore();
    }
}

function createFireworksExplosion(x, y, count = 40) {
    const colors = [
        '#ff2a85', // Accent Pink
        '#8a2be2', // Accent Purple
        '#ffeb3b', // Yellow
        '#00f0ff', // Cyan
        '#ff7700', // Orange
        '#a74bfb'  // Violet
    ];
    
    for (let i = 0; i < count; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        particles.push(new Particle(x, y, color));
    }
}

function updateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        if (p.alpha <= 0) {
            particles.splice(i, 1);
        } else {
            p.draw();
        }
    }
    
    requestAnimationFrame(updateParticles);
}
