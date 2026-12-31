/* ==========================================================================
   1. إعدادات ومعرفات إعلانات جوجل (تعديل من مكان واحد لكل الموقع)
   ========================================================================== */
const G_ID = 'AW-18651098501';
const C_L = 'RIIaCK_y0NUdEIXbxL1F';    // لابل الاتصال الهاتفي
const W_L = 'G5giCLLy0NUdEIXbxL1F';    // لابل نقرة الواتساب المباشرة
const F_L = 'p-RdCI_X19UdEIXbxL1F';    // لابل إرسال نموذج الاتصال المطور
const EXCLUDED_DEV_PHONES = ['966550955223', '0550955223'];

/* ==========================================================================
   2. تحميل كود تتبع جوجل بشكل غير متزامن دون تكرار
   ========================================================================== */
window.dataLayer = window.dataLayer || [];
if (typeof window.gtag !== 'function') {
    window.gtag = function () {
        window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', G_ID);
}

(function () {
    var existingGtag = document.querySelector('script[src*="googletagmanager.com/gtag/js"]');
    if (!existingGtag) {
        var gScript = document.createElement('script');
        gScript.async = true;
        gScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(G_ID);
        (document.head || document.documentElement).appendChild(gScript);
    }
})();

/* ==========================================================================
   2.1 دالة إرسال التحويل مع منع التكرار السريع على الجوال (Debounce)
   ========================================================================== */
const lastTrackTime = {};
function fireGoogleConversion(type, label, valueAmount) {
    if (!G_ID || !label || typeof window.gtag !== 'function') return;

    var now = Date.now();
    if (lastTrackTime[type] && now - lastTrackTime[type] < 2000) {
        return;
    }
    lastTrackTime[type] = now;

    window.gtag('event', 'conversion', {
        'send_to': G_ID + '/' + label,
        'value': valueAmount,
        'currency': 'SAR',
        'transport_type': 'beacon'
    });
}
window.fireGoogleConversion = fireGoogleConversion;

/* ==========================================================================
   3. مستشعر رصد النقرات التلقائي لإعلانات جوجل (اتصال وواتساب)
   ========================================================================== */
document.addEventListener('click', function (e) {
    if (!e.target || typeof e.target.closest !== 'function') return;
    var a = e.target.closest('a');
    if (!a) return;

    // استثناء رابط ورقم المطور نهائياً من التتبع
    if (
        a.classList.contains('dev-link') ||
        a.getAttribute('data-no-track') === 'true' ||
        a.hasAttribute('data-no-track') ||
        a.closest('[data-no-track="true"]')
    ) {
        return;
    }

    var href = (a.getAttribute('href') || a.href || '').trim();
    if (!href) return;

    var lowerHref = href.toLowerCase();
    var cleanDigits = href.replace(/\D/g, '');

    var isDevPhone = EXCLUDED_DEV_PHONES.some(function (num) {
        return num && cleanDigits.includes(num);
    });
    if (isDevPhone) return;

    // رصد نقرة الاتصال الهاتفي
    if (lowerHref.startsWith('tel:')) {
        fireGoogleConversion('call', C_L, 100.0);
        return;
    }

    // رصد نقرة الواتساب المباشرة
    if (
        lowerHref.includes('wa.me') ||
        lowerHref.includes('api.whatsapp.com') ||
        lowerHref.includes('whatsapp.com/send') ||
        lowerHref.startsWith('whatsapp:')
    ) {
        fireGoogleConversion('whatsapp', W_L, 90.0);
        return;
    }
}, { capture: true, passive: true });

/* ==========================================================================
   3.1 مستشعر رصد إرسال النموذج
   ========================================================================== */
document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'contactForm') {
        if (typeof e.target.checkValidity === 'function' && !e.target.checkValidity()) {
            return;
        }
        fireGoogleConversion('form', F_L, 80.0);
    }
}, true);

/* ==========================================================================
   4 & 5. تفعيل قائمة الجوال وزر الصعود للأعلى بعد اكتمال هيكل الصفحة
   ========================================================================== */
document.addEventListener('DOMContentLoaded', function () {
    // 4. قائمة الجوال (Hamburger Menu)
    const menuToggle = document.getElementById('menuToggle') || document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');

    function closeMobileMenu() {
        if (!navMenu) return;
        navMenu.classList.remove('open');
        if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    }

    if (menuToggle && navMenu) {
        menuToggle.setAttribute('aria-expanded', 'false');

        menuToggle.addEventListener('click', function (e) {
            e.stopPropagation();
            const isOpen = navMenu.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        navMenu.addEventListener('click', function (e) {
            if (e.target && e.target.closest('a')) {
                closeMobileMenu();
            }
        });

        document.addEventListener('click', function (e) {
            if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                closeMobileMenu();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeMobileMenu();
            }
        });
    }

    // 5. زر الصعود للأعلى (يعمل في الرئيسية وفي الصفحات الداخلية بدون .hero)
    const backToTopBtn = document.getElementById('backToTop');
    const heroSection = document.querySelector('.hero');
    let hideTimer = null;

    if (backToTopBtn) {
        backToTopBtn.style.display = 'none';

        function toggleBackToTop(show) {
            if (hideTimer) {
                clearTimeout(hideTimer);
                hideTimer = null;
            }
            if (show) {
                backToTopBtn.style.display = 'flex';
                requestAnimationFrame(function () {
                    backToTopBtn.classList.add('show');
                });
            } else {
                backToTopBtn.classList.remove('show');
                hideTimer = setTimeout(function () {
                    if (!backToTopBtn.classList.contains('show')) {
                        backToTopBtn.style.display = 'none';
                    }
                }, 250);
            }
        }

        if (heroSection && 'IntersectionObserver' in window) {
            const observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    toggleBackToTop(!entry.isIntersecting);
                });
            }, { threshold: 0 });
            observer.observe(heroSection);
        } else {
            window.addEventListener('scroll', function () {
                toggleBackToTop(window.scrollY > 300);
            }, { passive: true });
        }

        backToTopBtn.addEventListener('click', function () {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});
