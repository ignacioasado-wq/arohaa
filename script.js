// ============================================
// CONFIGURACIÓN Y OPTIMIZACIONES
// ============================================
const TOTAL_SCREENS = 5;
let currentScreen = 1;
let isScrolling = false;
let rafId = null;

// Performance optimizations
const useRAF = window.requestAnimationFrame || ((cb) => setTimeout(cb, 16));
const throttle = (func, limit) => {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
};

const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// ============================================
// LOADING SCREEN
// ============================================
function hideLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.style.display = 'none';
            initEverything();
        }, 600);
    }
}

// ============================================
// CURSOR PERSONALIZADO
// ============================================
function initCustomCursor() {
    // Solo activar en desktop, no móvil
    if (window.innerWidth < 768) return;
    
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursorFollower');
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    function updateCursor() {
        if (cursor) {
            cursor.style.left = mouseX + 'px';
            cursor.style.top = mouseY + 'px';
        }

        if (follower) {
            followerX += (mouseX - followerX) * 0.15;
            followerY += (mouseY - followerY) * 0.15;
            follower.style.left = followerX + 'px';
            follower.style.top = followerY + 'px';
        }
        requestAnimationFrame(updateCursor);
    }

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true });

    requestAnimationFrame(updateCursor);

    // Interactividad con elementos
    const interactiveElements = document.querySelectorAll('button, a, .gallery-img, .montage-img');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            if (cursor) cursor.classList.add('cursor-hover');
            if (follower) follower.classList.add('cursor-hover');
        });
        el.addEventListener('mouseleave', () => {
            if (cursor) cursor.classList.remove('cursor-hover');
            if (follower) follower.classList.remove('cursor-hover');
        });
    });
}

// ============================================
// PARTÍCULAS OPTIMIZADAS CON CANVAS
// ============================================
function initParticles() {
    const canvas = document.getElementById('particlesCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const particles = [];
    const particleCount = 20; // Reducido para mejor rendimiento

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', debounce(resizeCanvas, 250));

    class Particle {
        constructor() {
            this.reset();
            this.y = Math.random() * canvas.height;
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = -10;
            this.size = Math.random() * 3 + 1;
            this.speed = Math.random() * 2 + 0.5;
            this.opacity = Math.random() * 0.5 + 0.3;
            const colors = ['#f8b500', '#ff6b9d', '#c44569', '#667eea', '#764ba2'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }

        update() {
            this.y += this.speed;
            this.x += Math.sin(this.y * 0.01) * 0.5;
            
            if (this.y > canvas.height + 10) {
                this.reset();
            }
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    let lastTime = 0;
    const fps = 30; // Limitar FPS para mejor rendimiento
    const frameInterval = 1000 / fps;

    function animate(currentTime) {
        if (currentTime - lastTime >= frameInterval) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            lastTime = currentTime;
        }
        rafId = requestAnimationFrame(animate);
    }
    animate(0);
}

// ============================================
// FUEGOS ARTIFICIALES OPTIMIZADOS
// ============================================
function initFireworks() {
    const fireworksContainer = document.getElementById('fireworks');
    if (!fireworksContainer) return;

    function explode(x, y) {
        const colors = ['#f8b500', '#ff6b9d', '#c44569', '#667eea', '#4facfe', '#ffd93d'];
        const particleCount = 20; // Reducido para mejor rendimiento
        const particles = [];

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework';
            
            const angle = (Math.PI * 2 * i) / particleCount;
            const velocity = 100 + Math.random() * 60;
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;
            
            const color = colors[Math.floor(Math.random() * colors.length)];
            particle.style.cssText = `
                position: absolute;
                left: ${x}px;
                top: ${y}px;
                width: 6px;
                height: 6px;
                background: ${color};
                border-radius: 50%;
                box-shadow: 0 0 15px ${color};
                pointer-events: none;
                z-index: 1000;
                --tx: ${vx}px;
                --ty: ${vy}px;
            `;
            
            fireworksContainer.appendChild(particle);
            particles.push(particle);
            
            setTimeout(() => {
                particle.style.transition = 'all 1.2s ease-out';
                particle.style.transform = `translate(var(--tx), var(--ty)) scale(0)`;
                particle.style.opacity = '0';
                setTimeout(() => particle.remove(), 1200);
            }, 10);
        }
    }

    setInterval(() => {
        if (document.querySelector('.screen.active')) {
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * window.innerHeight * 0.35;
            explode(x, y);
        }
    }, 5000); // Menos frecuente para mejor rendimiento
}

// ============================================
// COUNTDOWN MEJORADO
// ============================================
function startCountdown() {
    const countdownEl = document.getElementById('countdown');
    const mainMessage = document.getElementById('mainMessage');
    const countdownNumber = document.getElementById('countdownNumber');
    
    if (!countdownEl || !countdownNumber) return;
    
    let count = 3;

    const countInterval = setInterval(() => {
        if (count > 0) {
            countdownNumber.textContent = count;
            countdownNumber.style.animation = 'none';
            setTimeout(() => {
                countdownNumber.style.animation = 'pulse-countdown 1s ease-in-out';
            }, 10);
            count--;
        } else {
            clearInterval(countInterval);
            countdownNumber.textContent = '🎉';
            setTimeout(() => {
                countdownEl.classList.add('hidden');
                mainMessage.classList.remove('hidden');
                initFireworks();
            }, 1000);
        }
    }, 1000);
}

// ============================================
// BARRA DE PROGRESO
// ============================================
function updateProgress() {
    const progressBar = document.getElementById('progressBar');
    if (!progressBar) return;
    
    const progress = (currentScreen / TOTAL_SCREENS) * 100;
    progressBar.style.width = progress + '%';
}

// ============================================
// SCROLL SUAVE OPTIMIZADO
// ============================================
function scrollToScreen(screenNumber) {
    if (isScrolling) return;
    isScrolling = true;
    
    const targetScreen = document.getElementById(`screen${screenNumber}`);
    if (!targetScreen) {
        isScrolling = false;
        return;
    }

    targetScreen.classList.remove('hidden');
    
    const targetPosition = targetScreen.offsetTop;
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const duration = 800;
    let start = null;

    function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function animation(currentTime) {
        if (start === null) start = currentTime;
        const timeElapsed = currentTime - start;
        const progress = Math.min(timeElapsed / duration, 1);
        const ease = easeInOutCubic(progress);
        
        window.scrollTo(0, startPosition + distance * ease);
        
        if (progress < 1) {
            requestAnimationFrame(animation);
        } else {
            showScreen(screenNumber);
            setTimeout(() => {
                isScrolling = false;
            }, 300);
        }
    }

    requestAnimationFrame(animation);
}

// ============================================
// NAVEGACIÓN ENTRE PANTALLAS
// ============================================
function showScreen(screenNumber) {
    currentScreen = screenNumber;
    
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    const targetScreen = document.getElementById(`screen${screenNumber}`);
    if (targetScreen) {
        setTimeout(() => {
            targetScreen.classList.add('active');
            updateProgress();
            
            // Efectos específicos por pantalla
            if (screenNumber === 3) {
                animateTimeline();
            } else if (screenNumber === 4) {
                createSpecialEffects();
            }
            
            // Ocultar hint de scroll
            const scrollHint = document.getElementById('scrollHint');
            if (scrollHint) {
                scrollHint.classList.remove('visible');
            }
        }, 100);
    }
}

// ============================================
// ANIMACIONES DEL TIMELINE
// ============================================
function animateTimeline() {
    const timelineItems = document.querySelectorAll('.timeline-item');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateX(0)';
                }, index * 200);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    timelineItems.forEach(item => {
        observer.observe(item);
    });
}

// ============================================
// EFECTOS ESPECIALES
// ============================================
function createSpecialEffects() {
    for (let i = 0; i < 15; i++) { // Reducido
        setTimeout(() => {
            const heart = document.createElement('div');
            const hearts = ['❤️', '💕', '💖', '💗', '💓', '💝'];
            heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            heart.style.cssText = `
                position: fixed;
                font-size: ${Math.random() * 25 + 18}px;
                left: ${Math.random() * 100}%;
                top: 100%;
                pointer-events: none;
                z-index: 1000;
                opacity: 0.9;
                filter: blur(${Math.random() * 2}px);
                transition: transform ${Math.random() * 4 + 3}s ease-out, opacity ${Math.random() * 4 + 3}s ease-out;
            `;
            
            document.body.appendChild(heart);
            
            const endX = (Math.random() - 0.5) * 300;
            heart.style.transform = `translateY(-${window.innerHeight + 150}px) translateX(${endX}px) rotate(${Math.random() * 360}deg)`;
            heart.style.opacity = '0';
            
            setTimeout(() => heart.remove(), 5000);
        }, i * 200); // Más espaciado
    }
}

// ============================================
// MANEJO DE RESPUESTAS
// ============================================
function handleResponse(response) {
    const screen4 = document.getElementById('screen4');
    const screen5 = document.getElementById('screen5');
    const celebrationTitle = document.getElementById('celebrationTitle');
    const celebrationText = document.getElementById('celebrationText');
    const responseMessage = document.getElementById('responseMessage');
    const responseText = responseMessage?.querySelector('.response-text');

    if (response === 'yes') {
        if (responseText) responseText.textContent = '¡Me hace muy feliz saberlo! 💕';
        if (celebrationTitle) celebrationTitle.textContent = '¡Gracias por decir sí! 🎉';
        if (celebrationText) {
            celebrationText.textContent = 'Estoy muy emocionado de comenzar este nuevo año a tu lado. Juntos vamos a crear recuerdos increíbles y vivir momentos inolvidables. ¡Este 2025 será especial porque lo compartiremos juntos!';
        }
    } else if (response === 'maybe') {
        if (responseText) responseText.textContent = 'Tómate el tiempo que necesites, estaré aquí esperando 😊';
        if (celebrationTitle) celebrationTitle.textContent = 'Entiendo perfectamente 💫';
        if (celebrationText) {
            celebrationText.textContent = 'Sé que es una decisión importante y respeto completamente tu tiempo. Solo quería que supieras lo que siento. Estaré aquí cuando quieras hablar o cuando estés lista.';
        }
    }

    if (responseMessage) responseMessage.classList.remove('hidden');
    
    setTimeout(() => {
        if (screen4) screen4.classList.remove('active');
        scrollToScreen(5);
        
        if (response === 'yes') {
            createCelebrationFireworks();
        }
    }, 2000);
}

function createCelebrationFireworks() {
    let count = 0;
    const maxFireworks = 10; // Reducido
    
    const interval = setInterval(() => {
        if (count >= maxFireworks) {
            clearInterval(interval);
            return;
        }
        
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * window.innerHeight * 0.5;
        
        const colors = ['#f8b500', '#ff6b9d', '#c44569', '#667eea', '#ffd93d'];
        const particleCount = 25; // Reducido

        for (let i = 0; i < particleCount; i++) {
            const firework = document.createElement('div');
            const angle = (Math.PI * 2 * i) / particleCount;
            const velocity = 180 + Math.random() * 70;
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            firework.style.cssText = `
                position: fixed;
                left: ${x}px;
                top: ${y}px;
                width: 8px;
                height: 8px;
                background: ${color};
                border-radius: 50%;
                box-shadow: 0 0 20px ${color};
                pointer-events: none;
                z-index: 1000;
                transition: all 2s ease-out;
            `;
            
            document.body.appendChild(firework);
            
            setTimeout(() => {
                firework.style.transform = `translate(${vx}px, ${vy}px) scale(0)`;
                firework.style.opacity = '0';
                setTimeout(() => firework.remove(), 2000);
            }, 10);
        }
        
        count++;
    }, 800); // Menos frecuente

    setTimeout(() => clearInterval(interval), 10000); // Más corto
}

// ============================================
// SCROLL HINT
// ============================================
function initScrollHint() {
    const scrollHint = document.getElementById('scrollHint');
    if (!scrollHint) return;

    // Mostrar después de 3 segundos en la primera pantalla
    setTimeout(() => {
        if (currentScreen === 1) {
            scrollHint.classList.add('visible');
        }
    }, 3000);

    scrollHint.addEventListener('click', () => {
        scrollToScreen(2);
    });
}

// ============================================
// MODAL DE IMÁGENES
// ============================================
function setupImageModals() {
    document.querySelectorAll('.gallery-img, .final-img, .montage-img, .preview-img').forEach(img => {
        img.addEventListener('click', function(e) {
            e.stopPropagation();
            
            const modal = document.createElement('div');
            modal.className = 'image-modal';
            modal.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.95);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                cursor: pointer;
                opacity: 0;
                transition: opacity 0.3s ease;
            `;
            
            const imgClone = this.cloneNode();
            imgClone.style.cssText = `
                max-width: 95%;
                max-height: 95%;
                object-fit: contain;
                border-radius: 20px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8);
                pointer-events: none;
            `;
            
            modal.appendChild(imgClone);
            document.body.appendChild(modal);
            
            setTimeout(() => modal.style.opacity = '1', 10);
            
            const closeModal = () => {
                modal.style.opacity = '0';
                setTimeout(() => modal.remove(), 300);
            };
            
            modal.addEventListener('click', closeModal);
            
            const escHandler = (e) => {
                if (e.key === 'Escape') {
                    closeModal();
                    document.removeEventListener('keydown', escHandler);
                }
            };
            document.addEventListener('keydown', escHandler);
        });
    });
}

// ============================================
// NAVEGACIÓN CON BOTONES
// ============================================
function setupButtonNavigation() {
    document.getElementById('btnContinue1')?.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToScreen(2);
    });

    document.getElementById('btnContinue2')?.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToScreen(3);
    });

    document.getElementById('btnContinue3')?.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToScreen(4);
    });

    document.getElementById('btnYes')?.addEventListener('click', (e) => {
        e.preventDefault();
        handleResponse('yes');
    });

    document.getElementById('btnMaybe')?.addEventListener('click', (e) => {
        e.preventDefault();
        handleResponse('maybe');
    });

    document.getElementById('btnBack')?.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToScreen(4);
    });
}

// ============================================
// DETECCIÓN DE SCROLL
// ============================================
const handleScroll = throttle(() => {
    const screens = document.querySelectorAll('.screen:not(.hidden)');
    const scrollPosition = window.scrollY + window.innerHeight / 2;
    
    screens.forEach((screen) => {
        const screenTop = screen.offsetTop;
        const screenBottom = screenTop + screen.offsetHeight;
        const screenNumber = parseInt(screen.dataset.screen);
        
        if (scrollPosition >= screenTop && scrollPosition < screenBottom) {
            if (!screen.classList.contains('active') && !isScrolling) {
                currentScreen = screenNumber;
                showScreen(screenNumber);
            }
        }
    });
}, 100);

// ============================================
// INICIALIZACIÓN COMPLETA
// ============================================
function initEverything() {
    initCustomCursor();
    initParticles();
    startCountdown();
    updateProgress();
    setupButtonNavigation();
    setupImageModals();
    initScrollHint();
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    setTimeout(() => {
        showScreen(1);
    }, 500);
}

// ============================================
// INICIO
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Simular carga
    setTimeout(hideLoader, 1500);
    
    // Prevenir scroll no deseado
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
        document.body.style.overflow = '';
    }, 2000);
});