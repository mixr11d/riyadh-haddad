/* ==========================================================================
   1. إعدادات ومعرفات إعلانات جوجل (تعديل من مكان واحد لكل الموقع)
   ========================================================================== */
const G_ID = 'AW-18651098501'; 
const C_L = 'RIIaCK_y0NUdEIXbxL1F';    // لابل الاتصال الهاتفي
const W_L = 'G5giCLLy0NUdEIXbxL1F';    // لابل نقرة الواتساب المباشرة
const F_L = 'p-RdCI_X19UdEIXbxL1F';    // لابل إرسال نموذج الاتصال المطور

/* ==========================================================================
   2. تحميل كود تتبع جوجل بشكل غير متزامن (async لا يعطل FCP)
   ========================================================================== */
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', G_ID);

(function() {
    var gScript = document.createElement('script');
    gScript.async = true;
    gScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + G_ID;
    (document.head || document.documentElement).appendChild(gScript);
})();

/* ==========================================================================
   3. مستشعر رصد النقرات التلقائي لإعلانات جوجل (اتصال وواتساب)
   ========================================================================== */
document.addEventListener('click', function(e) {
    var a = e.target.closest('a');
    if (!a) return;
    
    var href = (a.href || '').trim();
    var lowerHref = href.toLowerCase();
    var cleanHref = href.replace(/[\s\-\(\)\+]/g, '');

    // استثناء رابط ورقم المطور (الرعد التقني) من التتبع نهائياً
    if (a.classList.contains('dev-link') || cleanHref.includes('966578539687') || cleanHref.includes('0578539687')) {
        return;
    }
    
    // رصد نقرة الاتصال الهاتفي
    if (lowerHref.startsWith('tel:')) {
        gtag('event', 'conversion', {
            'send_to': G_ID + '/' + C_L,
            'value': 100.0,
            'currency': 'SAR',
            'transport_type': 'beacon'
        });
    }
    
    // رصد نقرة الواتساب المباشرة
    if (lowerHref.includes('wa.me/') || lowerHref.includes('whatsapp.com') || lowerHref.startsWith('whatsapp:')) {
        gtag('event', 'conversion', {
            'send_to': G_ID + '/' + W_L,
            'value': 90.0,
            'currency': 'SAR',
            'transport_type': 'beacon'
        });
    }
}, true);

/* ==========================================================================
   3.1 مستشعر رصد إرسال النموذج
   ========================================================================== */
document.addEventListener('submit', function(e) {
    if (e.target && e.target.id === 'contactForm') {
        gtag('event', 'conversion', {
            'send_to': G_ID + '/' + F_L,
            'value': 80.0,
            'currency': 'SAR',
            'transport_type': 'beacon'
        });
    }
});

/* ==========================================================================
   4 & 5. تفعيل قائمة الجوال وزر الصعود للأعلى بعد اكتمال هيكل الصفحة
   ========================================================================== */
document.addEventListener('DOMContentLoaded', function() {
    // 4. قائمة الجوال (Hamburger Menu)
    const menuToggle = document.getElementById('menuToggle') || document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function(e) {
            e.stopPropagation(); 
            navMenu.classList.toggle('open');
        });

        document.addEventListener('click', function(e) {
            if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                navMenu.classList.remove('open');
            }
        });
    }

    // 5. زر الصعود للأعلى (يعمل في الرئيسية وفي الصفحات الداخلية بدون .hero)
    const backToTopBtn = document.getElementById('backToTop');
    const heroSection = document.querySelector('.hero');

    if (backToTopBtn) {
        backToTopBtn.style.display = 'none';

        function toggleBackToTop(show) {
            if (show) {
                backToTopBtn.style.display = 'flex';
                setTimeout(() => backToTopBtn.classList.add('show'), 10);
            } else {
                backToTopBtn.classList.remove('show');
                setTimeout(() => {
                    if (!backToTopBtn.classList.contains('show')) {
                        backToTopBtn.style.display = 'none';
                    }
                }, 250);
            }
        }

        if (heroSection) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => toggleBackToTop(!entry.isIntersecting));
            }, { threshold: 0 });
            observer.observe(heroSection);
        } else {
            window.addEventListener('scroll', function() {
                toggleBackToTop(window.scrollY > 300);
            });
        }

        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});
