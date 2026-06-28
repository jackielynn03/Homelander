/* ── Role pill selection ── */
function selectRole(el) {
  el.parentElement.querySelectorAll('.role-pill').forEach(p => {
    p.classList.remove('selected');
    p.setAttribute('aria-checked', 'false');
  });
  el.classList.add('selected');
  el.setAttribute('aria-checked', 'true');
}

/* Keyboard support for role pills */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.role-pill').forEach(pill => {
    pill.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { 
        e.preventDefault(); 
        selectRole(pill); 
      }
    });
  });
});

/* ── Password visibility toggle ── */
function togglePw(id, btn) {
  const inp = document.getElementById(id);
  const showing = inp.type === 'text';
  inp.type = showing ? 'password' : 'text';
  btn.querySelector('i').className = showing ? 'ti ti-eye' : 'ti ti-eye-off';
  btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
}

/* ── Validation helpers ── */
function setError(fieldId, hasError) {
  const el = document.getElementById(fieldId);
  if (el) el.classList.toggle('error', hasError);
}

/* ── Login handler ── */
async function handleLogin() {
  const user = document.getElementById('login-user').value.trim();
  const pw   = document.getElementById('login-pw').value;
  const role = document.querySelector('.role-pill.selected')?.dataset.role || 'user';
  let valid = true;

  setError('f-login-user', !user);
  if (!user) valid = false;
  
  setError('f-login-pw', !pw);
  if (!pw) valid = false;

  if (!valid) return;

  try {
    // Send login data to the Node.js backend
    const response = await fetch('http://localhost:3000/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: user,
        password: pw,
        role: role
      })
    });

    const data = await response.json();

    if (!response.ok) {
      // Backend rejected the login (wrong password, username, or role)
      alert("Login failed: " + (data.error || 'Invalid credentials.'));
      return;
    }

    // 1. Show success message
    alert('Welcome back, ' + data.user.username + '! You are securely logged in.');
    
    // 2. CRUCIAL FIX: Save the user ID to the browser's memory
    localStorage.setItem('userId', data.user.id);
    localStorage.setItem('userRole', data.user.role);
    
    // 3. Redirect the user to the main page
    window.location.href = 'index.html';

  } catch (error) {
    console.error('Login Error:', error);
    alert('Could not connect to the server. Please ensure the Node.js backend is running in your terminal.');
  }
}