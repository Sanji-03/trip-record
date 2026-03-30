const supabaseUrl = "https://hwmcwnjmsloojevhfifx.supabase.co";
const supabaseKey = "sb_publishable_XX7sythirSsdof94TstFaQ_YWzxK_T9";

const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

/**
 * Google OAuth redirects back here. It must be an http(s) URL that matches
 * Supabase → Authentication → URL Configuration (Site URL + Redirect URLs).
 */
const APP_PUBLIC_URL = "https://cute-sprinkles-e25b3a.netlify.app";

function getOAuthRedirectUrl() {
    const base = (APP_PUBLIC_URL || "").trim().replace(/\/+$/, "");
    let url;
    if (base.startsWith("http://") || base.startsWith("https://")) {
        const path = window.location.pathname || "/";
        url = base + path;
    } else if (window.location.protocol === "http:" || window.location.protocol === "https:") {
        url = `${window.location.origin}${window.location.pathname}`;
    } else {
        return "";
    }
    try {
        return new URL(url).href;
    } catch {
        return "";
    }
}

/** Edit these values to match your fleet / support contact information. */
const CONTACT_DETAILS = {
    email: "evelinshajufleetpro@gmail.com",
    phoneDisplay: "9061573576",
    phoneTel: "+919061573576",
    addressHtml: "1200 Fleet Plaza, Suite 400<br>Chicago, IL 60601",
    hours: "Mon–Fri 8:00 AM – 6:00 PM (CT)",
};

function applyContactDetails() {
    const { email, phoneDisplay, phoneTel } = CONTACT_DETAILS;

    const emailLink = document.getElementById("registerContactEmail");
    const phoneLink = document.getElementById("registerContactPhone");

    if (emailLink) {
        emailLink.href = `mailto:${email}`;
        emailLink.textContent = email;
    }
    if (phoneLink) {
        phoneLink.href = `tel:${phoneTel}`;
        phoneLink.textContent = phoneDisplay;
    }
}

// Check if user is already logged in
window.addEventListener('load', async () => {
    applyContactDetails();
    initParticles();

    // Check if already logged in
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session?.user) {
        // Redirect to main app
        window.location.href = 'index.html';
        return;
    }
});

// PARTICLE BACKGROUND ANIMATION
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const particles = [];

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    function createParticle() {
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            size: Math.random() * 3 + 1,
            opacity: Math.random() * 0.5 + 0.2
        };
    }

    for (let i = 0; i < 50; i++) {
        particles.push(createParticle());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < 0 || particle.x > width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > height) particle.vy *= -1;

            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(102, 126, 234, ${particle.opacity})`;
            ctx.fill();
        });

        requestAnimationFrame(animate);
    }

    animate();
}

// REGISTER HANDLER
async function handleRegister() {
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("registerConfirmPassword").value;

    if (!email || !password || !confirmPassword) {
        showToast("Please fill in all fields", "error");
        return;
    }

    if (password !== confirmPassword) {
        showToast("Passwords do not match", "error");
        return;
    }

    if (password.length < 6) {
        showToast("Password must be at least 6 characters long", "error");
        return;
    }

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
        });

        if (error) {
            showToast(error.message, "error");
        } else {
            showToast("Account created successfully! Please check your email to verify your account.", "success");
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        }
    } catch (err) {
        showToast(err.message, "error");
    }
}

// GOOGLE REGISTER HANDLER
async function handleGoogleRegister() {
    const btn = document.getElementById("googleRegisterBtn");
    const originalHtml = btn ? btn.innerHTML : "";
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Redirecting...';
    }

    try {
        showToast("Redirecting to Google...", "info");
        const { error } = await supabaseClient.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: 'https://fleetpro-eosin.vercel.app'
            },
        });

        if (error) {
            showToast(error.message, "error");
            resetGoogleBtn();
        }
    } catch (err) {
        showToast(err.message, "error");
        resetGoogleBtn();
    }
}

function resetGoogleBtn() {
    const btn = document.getElementById("googleRegisterBtn");
    if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fab fa-google"></i> Continue with Google';
    }
}

// TOAST NOTIFICATIONS
function showToast(message, type = "info") {
    const toastContainer = document.getElementById("toastContainer");
    if (!toastContainer) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fas ${getToastIcon(type)}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" class="toast-close">&times;</button>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

function getToastIcon(type) {
    switch (type) {
        case "success": return "fa-check-circle";
        case "error": return "fa-exclamation-circle";
        case "warning": return "fa-exclamation-triangle";
        default: return "fa-info-circle";
    }
}