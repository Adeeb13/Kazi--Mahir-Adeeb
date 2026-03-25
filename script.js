// ============================================
// KAZI MAHIR ADEEB — WEBSITE SCRIPTS
// ============================================

// ---- CUSTOM CURSOR ----
const cursor = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');
let mouseX = 0, mouseY = 0;
let trailX = 0, trailY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top = mouseY + 'px';
});

function animateTrail() {
  trailX += (mouseX - trailX) * 0.12;
  trailY += (mouseY - trailY) * 0.12;
  cursorTrail.style.left = trailX + 'px';
  cursorTrail.style.top = trailY + 'px';
  requestAnimationFrame(animateTrail);
}
animateTrail();

document.querySelectorAll('a, button, .manga-panel, .research-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(2)';
    cursorTrail.style.transform = 'translate(-50%,-50%) scale(1.5)';
    cursorTrail.style.borderColor = 'var(--gold)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
    cursorTrail.style.transform = 'translate(-50%,-50%) scale(1)';
    cursorTrail.style.borderColor = 'var(--cyan)';
  });
});

// ---- PARTICLE SYSTEM ----
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

const particles = [];
const PARTICLE_COUNT = 120;

class Particle {
  constructor() {
    this.reset();
  }
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 1.5 + 0.3;
    this.speedX = (Math.random() - 0.5) * 0.3;
    this.speedY = (Math.random() - 0.5) * 0.3;
    this.opacity = Math.random() * 0.6 + 0.1;
    this.color = Math.random() > 0.85
      ? `rgba(245,200,66,${this.opacity})`
      : Math.random() > 0.7
        ? `rgba(0,212,255,${this.opacity})`
        : `rgba(240,240,245,${this.opacity})`;
    this.twinkle = Math.random() * 0.02 + 0.005;
    this.twinkleDir = 1;
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.opacity += this.twinkle * this.twinkleDir;
    if (this.opacity > 0.8 || this.opacity < 0.05) this.twinkleDir *= -1;

    // Mouse interaction
    const dx = mouseX - this.x;
    const dy = mouseY - this.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < 100) {
      this.x -= dx * 0.01;
      this.y -= dy * 0.01;
    }

    if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
      this.reset();
    }
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

for (let i = 0; i < PARTICLE_COUNT; i++) {
  particles.push(new Particle());
}

// Shooting stars
const shootingStars = [];
class ShootingStar {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height * 0.5;
    this.length = Math.random() * 80 + 40;
    this.speed = Math.random() * 8 + 4;
    this.opacity = 1;
    this.angle = Math.PI / 6;
  }
  update() {
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    this.opacity -= 0.02;
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    const grad = ctx.createLinearGradient(
      this.x, this.y,
      this.x - Math.cos(this.angle) * this.length,
      this.y - Math.sin(this.angle) * this.length
    );
    grad.addColorStop(0, 'rgba(255,255,255,0.8)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - Math.cos(this.angle) * this.length, this.y - Math.sin(this.angle) * this.length);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

setInterval(() => {
  if (Math.random() > 0.7) shootingStars.push(new ShootingStar());
}, 2000);

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Connect nearby particles
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 100) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0,212,255,${0.05 * (1 - dist/100)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }

  particles.forEach(p => { p.update(); p.draw(); });

  for (let i = shootingStars.length - 1; i >= 0; i--) {
    shootingStars[i].update();
    shootingStars[i].draw();
    if (shootingStars[i].opacity <= 0) shootingStars.splice(i, 1);
  }

  requestAnimationFrame(animateParticles);
}
animateParticles();

// ---- TYPEWRITER ----
const words = ['Researcher', 'Architect', 'Survivor', 'Builder', 'Poet', 'Physicist', 'Founder'];
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typeEl = document.getElementById('typewriter');

function type() {
  const current = words[wordIndex];
  if (!isDeleting) {
    typeEl.textContent = current.substring(0, charIndex + 1);
    charIndex++;
    if (charIndex === current.length) {
      isDeleting = true;
      setTimeout(type, 1800);
      return;
    }
  } else {
    typeEl.textContent = current.substring(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
    }
  }
  setTimeout(type, isDeleting ? 60 : 100);
}
type();

// ---- SCROLL ANIMATIONS ----
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.timeline-item, .fade-in, .research-card, .manga-panel, .poem-card, .project-card').forEach(el => {
  observer.observe(el);
});

// Stagger timeline items
document.querySelectorAll('.timeline-item').forEach((el, i) => {
  el.style.transitionDelay = `${i * 0.1}s`;
});

// ---- NAV SCROLL EFFECT ----
window.addEventListener('scroll', () => {
  const nav = document.getElementById('nav');
  if (window.scrollY > 80) {
    nav.style.borderBottomColor = 'rgba(255,255,255,0.08)';
    nav.style.background = 'rgba(6,8,16,0.95)';
  } else {
    nav.style.borderBottomColor = 'rgba(255,255,255,0.05)';
    nav.style.background = 'rgba(6,8,16,0.8)';
  }
});

// ---- ACTIVE NAV ----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 200;
    if (window.scrollY >= sectionTop) current = section.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.style.color = link.getAttribute('href') === `#${current}` ? 'var(--cyan)' : '';
  });
});

// ---- GLITCH EFFECT ON HERO NAME ----
const heroName = document.querySelector('.hero-name');
if (heroName) {
  setInterval(() => {
    if (Math.random() > 0.95) {
      heroName.style.textShadow = '2px 0 var(--cyan), -2px 0 var(--red)';
      setTimeout(() => { heroName.style.textShadow = ''; }, 80);
    }
  }, 500);
}

console.log('%cKazi Mahir Adeeb', 'color: #f5c842; font-size: 2rem; font-weight: bold;');
console.log('%cResearcher. Architect. Survivor. Builder.', 'color: #00d4ff; font-size: 1rem;');
console.log('%cSSRN: https://papers.ssrn.com', 'color: #8890a8;');
