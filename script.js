// Script for Zhengjintang Website

// --- Navigation & Smooth Scroll ---
document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.nav-item');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Allow default behavior for external links (like trigger_point.html)
      const targetHref = link.getAttribute('href');
      if (targetHref.startsWith('#')) {
        e.preventDefault();
        const targetId = targetHref.substring(1);
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
          window.scrollTo({
            top: targetSection.offsetTop - 60, // Offset for fixed navbar
            behavior: 'smooth'
          });
        }
      }
    });
  });

  // Mobile Menu Toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }
});

// --- Carousel ---
let currentSlide = 0;
const slides = document.querySelectorAll('.carousel-item');
const totalSlides = slides.length;
const prevBtn = document.querySelector('.carousel-control.prev');
const nextBtn = document.querySelector('.carousel-control.next');
const indicators = document.querySelectorAll('.indicator');

// Resolve images by trying common extensions (用于轮播与LOGO)
function initAutoImages(selector) {
  const nodes = document.querySelectorAll(selector);
  const exts = ['.jpg', '.jpeg', '.png', '.webp'];
  nodes.forEach(img => {
    const base = img.getAttribute('data-basesrc');
    let idx = 0;
    function tryNext() {
      if (idx >= exts.length) {
        // Fallback: visual hint when not found
        img.style.background = '#8A6E3C';
        img.style.color = '#fff';
        img.style.objectFit = 'contain';
        img.alt = (img.alt || '图片') + '（未找到图片）';
        return;
      }
      const src = base + exts[idx++];
      const probe = new Image();
      probe.onload = () => { img.src = src; };
      probe.onerror = tryNext;
      probe.src = src;
    }
    tryNext();
  });
}

function updateCarousel() {
  const carouselInner = document.querySelector('.carousel-inner');
  if (carouselInner) {
    carouselInner.style.transform = `translateX(-${currentSlide * 33.333}%)`;
    indicators.forEach((ind, index) => {
      if (index === currentSlide) {
        ind.classList.add('active');
      } else {
        ind.classList.remove('active');
      }
    });
  }
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % totalSlides;
  updateCarousel();
}

function prevSlide() {
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  updateCarousel();
}

if (prevBtn && nextBtn) {
  nextBtn.addEventListener('click', nextSlide);
  prevBtn.addEventListener('click', prevSlide);
  // Auto play
  setInterval(nextSlide, 3000);
}

// Initialize images after DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initAutoImages('.slide-img');
  initAutoImages('.logo-img');
});

// --- Reservation Form ---
function prefillService(serviceName) {
  const serviceSelect = document.getElementById('service');
  if (serviceSelect) {
    serviceSelect.value = serviceName;
    // Scroll to form
    const formSection = document.getElementById('reserve');
    if (formSection) {
      window.scrollTo({
        top: formSection.offsetTop - 60,
        behavior: 'smooth'
      });
    }
  }
}

const reserveForm = document.getElementById('reserveForm');
if (reserveForm) {
  function hasLC() {
    return typeof AV !== 'undefined' && AV && window.ADMIN_CONFIG && ADMIN_CONFIG.LEANCLOUD && ADMIN_CONFIG.LEANCLOUD.appId && ADMIN_CONFIG.LEANCLOUD.appKey && ADMIN_CONFIG.LEANCLOUD.serverURL && ADMIN_CONFIG.LEANCLOUD.appId !== 'YOUR_APP_ID';
  }
  let lcInited = false;
  try {
    if (hasLC()) {
      AV.init({
        appId: ADMIN_CONFIG.LEANCLOUD.appId,
        appKey: ADMIN_CONFIG.LEANCLOUD.appKey,
        serverURL: ADMIN_CONFIG.LEANCLOUD.serverURL
      });
      lcInited = true;
    }
  } catch (e) {
    lcInited = false;
  }
  function saveLocal(data) {
    const s = localStorage.getItem('reservations');
    let list = [];
    try { list = s ? JSON.parse(s) : []; } catch (e) { list = []; }
    list.unshift(data);
    localStorage.setItem('reservations', JSON.stringify(list));
  }
  function saveLC(data) {
    const Obj = AV.Object.extend('Reservation');
    const o = new Obj();
    Object.keys(data).forEach(k => o.set(k, data[k]));
    return o.save();
  }
  reserveForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Validation
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const date = document.getElementById('date').value;
    const service = document.getElementById('service').value;

    if (!name || !phone || !date || !service) {
      alert('请填写完整信息');
      return;
    }

    const phonePattern = /^1[3-9]\d{9}$/;
    if (!phonePattern.test(phone)) {
      alert('请输入正确的手机号');
      return;
    }

    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      alert('预约日期不能选择过去的日期');
      return;
    }

    const remark = document.getElementById('remark').value.trim();
    const now = new Date().toISOString();
    const payload = { name, phone, service, date, remark, status: '待处理', createdAt: now };
    if (lcInited) {
      saveLC(payload).then(() => {
        alert('预约提交成功！我们会尽快与您联系。');
        reserveForm.reset();
      }).catch(() => {
        saveLocal(payload);
        alert('预约提交成功！我们会尽快与您联系。');
        reserveForm.reset();
      });
    } else {
      saveLocal(payload);
      alert('预约提交成功！我们会尽快与您联系。');
      reserveForm.reset();
    }
  });
}
