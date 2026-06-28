// Dropdown Toggle
function toggleDropdown() { 
    const dropdown = document.getElementById("userDropdown");
    if(dropdown) dropdown.classList.toggle("show"); 
}

// Global Click Handler (Closes modals and dropdowns)
window.onclick = function(event) {
    if (!event.target.matches('.avatar-btn')) {
        document.querySelectorAll(".dropdown").forEach(d => d.classList.remove('show'));
    }
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
}

// Secure Logout
async function handleLogout() { 
    try { await apiFetch(`${API_BASE}/api/auth/logout`, { method: 'POST' }); } catch (e) { }
    localStorage.removeItem('userId'); 
    localStorage.removeItem('userRole'); 
    window.location.href = 'login.html'; 
}

// Universal Lightbox
function openLightbox(src) { 
    const img = document.getElementById('lightbox-img');
    const lb = document.getElementById('lightbox');
    if(img && lb) { img.src = src; lb.style.display = 'flex'; }
}
function closeLightbox() { 
    const lb = document.getElementById('lightbox');
    if(lb) lb.style.display = 'none'; 
}