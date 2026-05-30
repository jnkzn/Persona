document.addEventListener("DOMContentLoaded", () => {
    const bgAudio = document.getElementById("bg-audio");

    // --- 1. SMART AUDIO TOGGLE ---
    document.body.addEventListener("click", (e) => {
        // Prevent pausing if we are clicking a link or inside a link
        if (e.target.closest('a')) return;

        if (bgAudio) {
            if (bgAudio.paused) {
                bgAudio.play().catch(err => console.log("Play blocked:", err));
            } else {
                bgAudio.pause();
            }
        }
    });

    // --- 2. TRANSITION LOGIC ---
    const applyWipeTransition = (url) => {
        document.body.classList.add("wipe-out");
        setTimeout(() => document.body.classList.add("wipe-active"), 10);
        setTimeout(() => { window.location.href = url; }, 500);
    };

    // Combined link selector to cleaner handle both landing and menu transitions
    document.querySelectorAll(".background-container a, .nav-wrapper a").forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            if (link.closest(".background-container") && bgAudio && bgAudio.paused) {
                bgAudio.play().catch(err => console.log("Audio autoplay blocked:", err));
            }
            applyWipeTransition(link.getAttribute("href"));
        });
    });
});

// --- 3. BACKGROUND VIDEO INTRO & LOOP ---
window.addEventListener("load", () => {
    const video = document.getElementById("bg-video");
    if (!video) return;

    const loopStart = 3;
    const loopEnd = 6;

    // Enforce background video standards
    video.muted = true;
    video.playsInline = true; 
    video.loop = false; // Turn off native loop so our custom timing takes over

    // Start from 0 to play the intro, then let the monitor catch it at loopEnd
    video.play().catch(err => {
        console.log("Video autoplay blocked by browser. Waiting for user interaction.", err);
        // Fallback: play on first user click if browser blocks it
        document.body.addEventListener('click', () => { video.play(); }, { once: true });
    });

    // High-Precision Monitor
    const monitor = () => {
        // Once video hits or passes 6 seconds, snap it back to 3 seconds
        if (video.currentTime >= loopEnd) {
            video.currentTime = loopStart;
        }
        requestAnimationFrame(monitor);
    };
    requestAnimationFrame(monitor);

    // Safety Net: ONLY handle it if the video naturally reaches its actual absolute end
    video.addEventListener("ended", () => {
        video.currentTime = loopStart;
        video.play();
    });
});