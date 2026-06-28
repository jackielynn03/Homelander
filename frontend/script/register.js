/* ── Password visibility toggle ── */
function togglePw(id, btn) {
  const inp = document.getElementById(id);
  const showing = inp.type === 'text';
  inp.type = showing ? 'password' : 'text';
  btn.querySelector('i').className = showing ? 'ti ti-eye' : 'ti ti-eye-off';
  btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
}

/* ── Password strength meter ── */
function checkStrength(val) {
  const bar = document.getElementById('strength-bar');
  const label = document.getElementById('strength-label');
  bar.className = 'strength-bar';
  if (!val) { label.textContent = ''; return; }
  const checks = [
    val.length >= 8,
    /[A-Z]/.test(val),
    /[0-9]/.test(val),
    /[^A-Za-z0-9]/.test(val)
  ];
  const score = checks.filter(Boolean).length;
  const levels = ['', 'str-weak', 'str-fair', 'str-good', 'str-strong'];
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  
  if (score > 0) {
    bar.classList.add(levels[score]);
    label.textContent = labels[score];
  }
}

/* ── Validation helpers ── */
function setError(fieldId, hasError) {
  const el = document.getElementById(fieldId);
  if (el) el.classList.toggle('error', hasError);
}

/* ── Register handler ── */
async function handleRegister() {
  // Grab values from the updated inputs
  const username  = document.getElementById('reg-user').value.trim();
  const email     = document.getElementById('reg-email').value.trim();
  const phone     = document.getElementById('reg-phone').value.trim();
  const pw        = document.getElementById('reg-pw').value;
  const confirm   = document.getElementById('reg-confirm').value;
  
  let valid = true;

  // Validate fields
  setError('f-reg-user', !username);
  if (!username) valid = false;

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  setError('f-reg-email', !emailOk);
  if (!emailOk) valid = false;

  setError('f-reg-phone', !phone);
  if (!phone) valid = false;
  
  setError('f-reg-pw', pw.length < 8);
  if (pw.length < 8) valid = false;
  
  setError('f-reg-confirm', pw !== confirm || !confirm);
  if (pw !== confirm || !confirm) valid = false;

  // Stop if any validation fails
  if (!valid) return;

  try {
    // Make the API request to the backend server
    const response = await fetch('http://localhost:3000/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: username,
        email: email,
        password: pw,
        phone_number: phone,
        role: 'user' // Hardcoded here to ensure they are created as standard users
      })
    });

    const data = await response.json();

    if (!response.ok) {
      // Show backend error message (e.g. "Email already exists")
      alert("Registration failed: " + (data.error || 'Unknown error occurred.'));
      return;
    }

    // On Success: Hide form and show success message
    document.getElementById('reg-form').style.display = 'none';
    document.getElementById('reg-success').style.display = 'block';
    
    // Updated success message (no email confirmation text)
    document.getElementById('reg-success-name').textContent =
      'Welcome, ' + username + '! Your account has been successfully created. You can now log in to your dashboard.';

  } catch (error) {
    console.error('Registration Error:', error);
    alert('Could not connect to the server. Please ensure the Node.js backend is running.');
  }
}