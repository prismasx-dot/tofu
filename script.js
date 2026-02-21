// --- 1. SMOOTH SCROLL SETUP (LENIS) ---
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    smooth: true,
})

function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
}
requestAnimationFrame(raf)

gsap.registerPlugin(ScrollTrigger);
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => { lenis.raf(time * 1000) })
gsap.ticker.lagSmoothing(0)


// --- 2. THREE.JS SCENE SETUP (VIBRANT & ORGANIC) ---
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

const lightBgColor = 0xF8F9FA;
scene.background = new THREE.Color(lightBgColor);
scene.fog = new THREE.FogExp2(lightBgColor, 0.04);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));


// --- 3. CREATE 3D GEOMETRY ---
const geometry = new THREE.IcosahedronGeometry(1, 1);
const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.2,
    metalness: 0.1,
    transmission: 0.5,
    transparent: true,
    opacity: 0.7
});

const objects = [];
const numObjects = 250;

for (let i = 0; i < numObjects; i++) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.x = (Math.random() - 0.5) * 50;
    mesh.position.y = (Math.random() - 0.5) * 50;
    mesh.position.z = (Math.random() - 0.5) * 100 - 10;

    if (Math.abs(mesh.position.x) < 4 && Math.abs(mesh.position.y) < 4) {
        mesh.position.x += (mesh.position.x > 0 ? 5 : -5);
    }

    mesh.rotation.x = Math.random() * Math.PI;
    mesh.rotation.y = Math.random() * Math.PI;

    const scale = Math.random() * 0.8 + 0.2;
    mesh.scale.set(scale, scale, scale);

    scene.add(mesh);
    objects.push({
        mesh: mesh,
        rotSpeedX: (Math.random() - 0.5) * 0.005,
        rotSpeedY: (Math.random() - 0.5) * 0.005
    });
}

// --- 4. VIBRANT DYNAMIC LIGHTING ---
const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambientLight);

const greenLight = new THREE.PointLight(0x10B981, 2, 50);
greenLight.position.set(5, 5, 2);
scene.add(greenLight);

const yellowLight = new THREE.PointLight(0xF59E0B, 2, 50);
yellowLight.position.set(-5, -5, 5);
scene.add(yellowLight);


// --- 5. RENDER LOOP ---
const clock = new THREE.Clock();

function animate() {
    const elapsedTime = clock.getElapsedTime();

    objects.forEach((obj) => {
        obj.mesh.rotation.x += obj.rotSpeedX;
        obj.mesh.rotation.y += obj.rotSpeedY;
        obj.mesh.position.y += Math.sin(elapsedTime * 1 + obj.mesh.position.x) * 0.003;
    });

    greenLight.position.x = Math.sin(elapsedTime * 0.5) * 10;
    yellowLight.position.y = Math.cos(elapsedTime * 0.5) * 10;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});


// --- 6. GSAP SCROLL ENHANCEMENTS & UI LOGIC ---
document.addEventListener("DOMContentLoaded", () => {

    // A. 3D Camera "Flying" 
    ScrollTrigger.create({
        trigger: ".scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate: (self) => {
            const targetZ = 5 - (self.progress * 60);
            camera.position.z = targetZ;
            camera.rotation.z = self.progress * 0.3;
        }
    });

    // B. Hero Image
    gsap.to("#title-1", {
        scrollTrigger: { trigger: ".hero-panel", start: "top top", end: "bottom center", scrub: true },
        y: -150, opacity: 0.1, scale: 0.95
    });

    gsap.fromTo(".parallax-img-1",
        { y: 150, opacity: 0, scale: 0.9 },
        {
            y: -50, opacity: 1, scale: 1, ease: "power2.out",
            scrollTrigger: { trigger: ".hero-panel", start: "top 80%", end: "center center", scrub: 1 }
        }
    );
    gsap.to(".parallax-img-1", {
        y: -300, opacity: 0,
        scrollTrigger: { trigger: ".hero-panel", start: "center center", end: "bottom top", scrub: 1 }
    });

    // C. The Harvest Parallax
    gsap.to(".banner-img", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: { trigger: "#harvest", start: "top bottom", end: "bottom top", scrub: true }
    });

    // D. Ingredients
    gsap.fromTo(".fade-up-element", { y: 100, opacity: 0 }, {
        y: 0, opacity: 1, stagger: 0.2,
        scrollTrigger: { trigger: "#ingredients", start: "top 70%", end: "top 30%", scrub: 1 }
    });

    gsap.fromTo(".c-img-1", { y: 200, opacity: 0, rotation: 10 }, {
        y: -50, opacity: 1, rotation: 0,
        scrollTrigger: { trigger: "#ingredients", start: "top 80%", end: "bottom top", scrub: 1 }
    });

    gsap.fromTo(".c-img-2", { y: 100, opacity: 0, scale: 0.8 }, {
        y: -100, opacity: 1, scale: 1,
        scrollTrigger: { trigger: "#ingredients", start: "top 60%", end: "bottom top", scrub: 1.5 }
    });

    // E. Macro Texture Reveal
    gsap.fromTo(".reveal-scale", { scale: 0.8, opacity: 0 }, {
        scale: 1, opacity: 1, duration: 1.5, ease: "expo.out",
        scrollTrigger: { trigger: "#texture", start: "top 75%" }
    });

    // F. HORIZONTAL SCROLLING 
    const storySection = document.querySelector('.horizontal-scroll-section');
    const scrollWrapper = document.querySelector('.horizontal-scroll-wrapper');

    if (storySection && scrollWrapper) {
        let scrollTween = gsap.to(scrollWrapper, {
            x: () => -(scrollWrapper.scrollWidth - window.innerWidth) + "px",
            ease: "none",
            scrollTrigger: {
                trigger: storySection, pin: true, start: "top top",
                end: () => "+=" + (scrollWrapper.scrollWidth - window.innerWidth),
                scrub: 1, invalidateOnRefresh: true
            }
        });

        const hImages = gsap.utils.toArray('.h-img');
        hImages.forEach(img => {
            gsap.from(img, {
                scale: 0.8, opacity: 0,
                scrollTrigger: {
                    trigger: img, containerAnimation: scrollTween,
                    start: "left center", toggleActions: "play none none reverse"
                }
            });
        });
    }

    // G. Vitality 
    gsap.fromTo(".reveal-slide-right", { x: -200, opacity: 0 }, {
        x: 0, opacity: 1, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: "#lifestyle", start: "top 70%" }
    });
    gsap.fromTo("#lifestyle .fade-up-element", { y: 100, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1, delay: 0.3, ease: "power3.out",
        scrollTrigger: { trigger: "#lifestyle", start: "top 70%" }
    });


    // H. Recipes Grid Stagger
    gsap.fromTo(".recipe-card",
        { y: 150, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: "back.out(1.2)", scrollTrigger: { trigger: "#recipes", start: "top 60%" } }
    );

    // I. Magnetic Buttons
    const magneticBtns = document.querySelectorAll('.magnetic-btn');
    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.3, ease: "power2.out" });
        });
        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" });
        });
    });


    // ==========================================
    // J. E-COMMERCE DRAWER LOGIC
    // ==========================================
    const orderTriggers = document.querySelectorAll('.order-trigger');
    const drawer = document.getElementById('order-drawer');
    const overlay = document.getElementById('drawer-overlay');
    const closeBtn = document.getElementById('close-drawer');
    const body = document.body;

    function openDrawer() {
        drawer.classList.add('open');
        overlay.classList.add('active');
        body.classList.add('drawer-open-lock'); // Prevent background scrolling
        lenis.stop(); // Stop smooth scrolling
    }

    function closeDrawer() {
        drawer.classList.remove('open');
        overlay.classList.remove('active');
        body.classList.remove('drawer-open-lock');
        lenis.start(); // Resume smooth scrolling
    }

    orderTriggers.forEach(btn => btn.addEventListener('click', openDrawer));
    closeBtn.addEventListener('click', closeDrawer);
    overlay.addEventListener('click', closeDrawer);

    // Cart Math Logic
    const unitPrice = 6.00;
    const qtyInput = document.getElementById('qty-input');
    const btnMinus = document.getElementById('qty-minus');
    const btnPlus = document.getElementById('qty-plus');
    const subtotalText = document.getElementById('subtotal-amount');

    function updateCart() {
        const qty = parseInt(qtyInput.value) || 1;
        const total = (qty * unitPrice).toFixed(2);
        subtotalText.innerText = total;

        // Disable minus button if qty is 1
        btnMinus.style.opacity = qty <= 1 ? "0.3" : "1";
        btnMinus.style.pointerEvents = qty <= 1 ? "none" : "auto";
    }

    btnPlus.addEventListener('click', () => {
        let current = parseInt(qtyInput.value) || 1;
        if (current < 20) {
            qtyInput.value = current + 1;
            updateCart();
        }
    });

    btnMinus.addEventListener('click', () => {
        let current = parseInt(qtyInput.value) || 1;
        if (current > 1) {
            qtyInput.value = current - 1;
            updateCart();
        }
    });

    // Pill toggles
    const pills = document.querySelectorAll('.pill');
    pills.forEach(pill => {
        pill.addEventListener('click', function () {
            pills.forEach(p => p.classList.remove('active'));
            this.classList.add('active');
            this.querySelector('input').checked = true;
        });
    });

    // Initial setup
    updateCart();

});
