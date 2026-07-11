const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const savedTheme = localStorage.getItem("devai-theme");

if (savedTheme) {
  root.setAttribute("data-theme", savedTheme);
}

themeToggle?.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", nextTheme);
  localStorage.setItem("devai-theme", nextTheme);
});

const query = new URLSearchParams(window.location.search);

const createToast = (message, variant = "default") => {
  const existing = document.querySelector(".auth-toast");
  existing?.remove();

  const toast = document.createElement("div");
  toast.className = "auth-toast";
  toast.dataset.variant = variant;
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("is-visible"));

  window.setTimeout(() => {
    toast.classList.remove("is-visible");
    window.setTimeout(() => toast.remove(), 220);
  }, 3200);
};

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const getPasswordScore = (value) => {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value)) score += 1;
  if (/[a-z]/.test(value) && /\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return score;
};

const strengthCopy = ["Very weak", "Weak", "Steady", "Strong", "Excellent"];

const updateStrengthMeter = (input) => {
  const targetId = input.dataset.strengthTarget;
  if (!targetId) return;

  const meter = document.querySelector(`[data-strength-meter="${targetId}"]`);
  if (!meter) return;

  const bars = meter.querySelectorAll(".strength-bars span");
  const label = meter.querySelector(".strength-label");
  const score = getPasswordScore(input.value);

  bars.forEach((bar, index) => {
    bar.classList.toggle("is-on", index < score);
  });

  if (label) {
    label.textContent = input.value
      ? `Password strength: ${strengthCopy[score]}`
      : "Password strength will appear as you type.";
  }
};

document.querySelectorAll("input[data-strength-target]").forEach((input) => {
  updateStrengthMeter(input);
  input.addEventListener("input", () => updateStrengthMeter(input));
});

document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const inputId = button.dataset.passwordToggle;
    const input = document.getElementById(inputId);
    if (!input) return;

    const reveal = input.type === "password";
    input.type = reveal ? "text" : "password";
    button.textContent = reveal ? "Hide" : "Show";
    button.setAttribute("aria-pressed", String(reveal));
  });
});

document.querySelectorAll("input[data-caps-target]").forEach((input) => {
  const warning = document.querySelector(`[data-caps-warning="${input.dataset.capsTarget}"]`);
  if (!warning) return;

  const toggleWarning = (event) => {
    const isActive = event.getModifierState?.("CapsLock");
    warning.classList.toggle("is-visible", Boolean(isActive));
  };

  input.addEventListener("keyup", toggleWarning);
  input.addEventListener("keydown", toggleWarning);
  input.addEventListener("blur", () => warning.classList.remove("is-visible"));
});

document.querySelectorAll("[data-social]").forEach((button) => {
  button.addEventListener("click", () => {
    const provider = button.dataset.social;
    createToast(`${provider} auth can be connected to the real backend next.`, "success");
  });
});

const setFieldError = (input, message = "") => {
  const field = input.closest(".field");
  const shell = input.closest(".input-shell");
  const error = field?.querySelector(".error-text");

  shell?.classList.toggle("is-invalid", Boolean(message));
  if (error) {
    error.textContent = message;
  }
};

const clearFormErrors = (form) => {
  form.querySelectorAll("input").forEach((input) => setFieldError(input, ""));
};

const syncButtonState = (form, predicate) => {
  const submit = form.querySelector('button[type="submit"]');
  if (submit) {
    submit.disabled = !predicate();
  }
};

const loginForm = document.getElementById("login-form");

if (loginForm) {
  const email = loginForm.querySelector("#login-email");
  const password = loginForm.querySelector("#login-password");

  const isReady = () => isValidEmail(email.value) && password.value.trim().length >= 8;

  loginForm.addEventListener("input", () => syncButtonState(loginForm, isReady));
  syncButtonState(loginForm, isReady);

  if (query.get("reset") === "success") {
    createToast("Password updated. Sign in with your new credentials.", "success");
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(loginForm);

    let hasError = false;

    if (!isValidEmail(email.value)) {
      setFieldError(email, "Enter a valid email address.");
      hasError = true;
    }

    if (password.value.trim().length < 8) {
      setFieldError(password, "Use at least 8 characters.");
      hasError = true;
    }

    if (hasError) return;

    const normalizedEmail = email.value.trim().toLowerCase();

    if (normalizedEmail.includes("missing")) {
      setFieldError(email, "Account not found. Try registering instead.");
      return;
    }

    if (normalizedEmail.includes("blocked")) {
      setFieldError(email, "Too many login attempts. Try again shortly.");
      return;
    }

    if (password.value === "wrongpass") {
      setFieldError(password, "Incorrect password.");
      return;
    }

    createToast("Signed in. Routing to the next step...", "success");

    window.setTimeout(() => {
      if (normalizedEmail.includes("unverified")) {
        window.location.href = `./verify-email.html?email=${encodeURIComponent(normalizedEmail)}`;
      } else {
        window.location.href = "./index.html";
      }
    }, 850);
  });
}

const registerForm = document.getElementById("register-form");

if (registerForm) {
  const name = registerForm.querySelector("#register-name");
  const email = registerForm.querySelector("#register-email");
  const password = registerForm.querySelector("#register-password");
  const confirmPassword = registerForm.querySelector("#register-confirm-password");
  const terms = registerForm.querySelector("#register-terms");

  const validatePassword = () => {
    if (password.value.length < 8) return "Use at least 8 characters.";
    if (!/[A-Z]/.test(password.value)) return "Add one uppercase letter.";
    if (!/[a-z]/.test(password.value)) return "Add one lowercase letter.";
    if (!/\d/.test(password.value)) return "Add one number.";
    if (!/[^A-Za-z0-9]/.test(password.value)) return "Add one special character.";
    return "";
  };

  const isReady = () =>
    name.value.trim().length >= 2 &&
    isValidEmail(email.value) &&
    !validatePassword() &&
    confirmPassword.value === password.value &&
    Boolean(terms.checked);

  registerForm.addEventListener("input", () => syncButtonState(registerForm, isReady));
  registerForm.addEventListener("change", () => syncButtonState(registerForm, isReady));
  syncButtonState(registerForm, isReady);

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(registerForm);

    let hasError = false;

    if (name.value.trim().length < 2) {
      setFieldError(name, "Enter your full name.");
      hasError = true;
    }

    if (!isValidEmail(email.value)) {
      setFieldError(email, "Use a valid email address.");
      hasError = true;
    }

    const passwordError = validatePassword();
    if (passwordError) {
      setFieldError(password, passwordError);
      hasError = true;
    }

    if (confirmPassword.value !== password.value) {
      setFieldError(confirmPassword, "Passwords do not match.");
      hasError = true;
    }

    if (!terms.checked) {
      createToast("Accept the terms before creating the account.", "error");
      hasError = true;
    }

    if (hasError) return;

    createToast("Account created. Verification email sent.", "success");
    window.setTimeout(() => {
      window.location.href = `./verify-email.html?email=${encodeURIComponent(email.value.trim())}`;
    }, 900);
  });
}

const forgotForm = document.getElementById("forgot-form");

if (forgotForm) {
  const email = forgotForm.querySelector("#forgot-email");
  const successPanel = document.querySelector("[data-forgot-success]");
  const emailMirrors = document.querySelectorAll("[data-user-email]");
  const continueLink = successPanel?.querySelector('a[href="./reset-password.html"]');

  const isReady = () => isValidEmail(email.value);
  forgotForm.addEventListener("input", () => syncButtonState(forgotForm, isReady));
  syncButtonState(forgotForm, isReady);

  forgotForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(forgotForm);

    if (!isValidEmail(email.value)) {
      setFieldError(email, "Use the email attached to your account.");
      return;
    }

    emailMirrors.forEach((node) => {
      node.textContent = email.value.trim();
    });

    if (continueLink) {
      continueLink.href = `./reset-password.html?email=${encodeURIComponent(email.value.trim())}`;
    }

    successPanel?.classList.add("is-visible");
    createToast("Reset link prepared. Continue to the password reset screen.", "success");
  });
}

const resetForm = document.getElementById("reset-form");

if (resetForm) {
  const emailMirror = document.querySelector("[data-user-email]");
  const password = resetForm.querySelector("#reset-password");
  const confirmPassword = resetForm.querySelector("#reset-confirm-password");

  if (query.get("email") && emailMirror) {
    emailMirror.textContent = query.get("email");
  }

  const validatePassword = () => {
    if (password.value.length < 8) return "Use at least 8 characters.";
    if (!/[A-Z]/.test(password.value) || !/[a-z]/.test(password.value)) {
      return "Use both uppercase and lowercase letters.";
    }
    if (!/\d/.test(password.value) || !/[^A-Za-z0-9]/.test(password.value)) {
      return "Add a number and a special character.";
    }
    return "";
  };

  const isReady = () => !validatePassword() && confirmPassword.value === password.value;

  resetForm.addEventListener("input", () => syncButtonState(resetForm, isReady));
  syncButtonState(resetForm, isReady);

  resetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(resetForm);

    let hasError = false;
    const passwordError = validatePassword();

    if (passwordError) {
      setFieldError(password, passwordError);
      hasError = true;
    }

    if (confirmPassword.value !== password.value) {
      setFieldError(confirmPassword, "Passwords do not match.");
      hasError = true;
    }

    if (hasError) return;

    createToast("Password updated. Take the secure route back in.", "success");
    window.setTimeout(() => {
      window.location.href = "./login.html?reset=success";
    }, 900);
  });
}

const verifyEmailNodes = document.querySelectorAll("[data-user-email]");
if (verifyEmailNodes.length && query.get("email")) {
  verifyEmailNodes.forEach((node) => {
    node.textContent = query.get("email");
  });
}

const openMailLink = document.querySelector('a[href="mailto:"]');
if (openMailLink && query.get("email")) {
  openMailLink.href = `mailto:${query.get("email")}`;
}

const resendButton = document.querySelector("[data-resend-button]");
if (resendButton) {
  let countdown = 0;
  let timerId = null;

  const syncResendLabel = () => {
    resendButton.disabled = countdown > 0;
    resendButton.textContent =
      countdown > 0 ? `Resend in ${countdown}s` : "Resend verification";
  };

  syncResendLabel();

  resendButton.addEventListener("click", () => {
    countdown = 30;
    syncResendLabel();
    createToast("A fresh verification email is on the way.", "success");

    timerId = window.setInterval(() => {
      countdown -= 1;
      syncResendLabel();
      if (countdown <= 0) {
        window.clearInterval(timerId);
      }
    }, 1000);
  });
}
