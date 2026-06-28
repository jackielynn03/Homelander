// Attach directly to the window object to prevent scoping crashes
window.API_BASE = 'http://localhost:3000';

async function apiFetch(url, options = {}) {
    options.credentials = 'include';
    let response = await fetch(url, options);
    
    if (response.status === 401) {
        // Trigger the refresh token endpoint
        const refreshRes = await fetch(`${window.API_BASE}/api/auth/refresh`, { 
            method: 'POST', 
            credentials: 'include' 
        });
        
        if (refreshRes.ok) {
            response = await fetch(url, options); // Retry original request
        } else {
            localStorage.removeItem('userId'); 
            localStorage.removeItem('userRole'); 
            window.location.href = 'login.html';
        }
    }
    return response;
}