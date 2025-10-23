document.addEventListener("DOMContentLoaded", () => {
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const rememberMe = document.getElementById("rememberMe");

  // Load saved credentials
  chrome.storage.local.get(["email", "password"], (result) => {
    if (result.email) {
      emailInput.value = result.email;
      rememberMe.checked = true;
    }
    if (result.password) {
      passwordInput.value = result.password;
    }
  });
});

document.getElementById("loginBtn").addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const rememberMe = document.getElementById("rememberMe").checked;
  const status = document.getElementById("status");

  // Reset status
  status.textContent = "";
  status.classList.remove("error");

  if (!email || !password) {
    status.textContent = "Please enter both fields.";
    status.classList.add("error");
    return;
  }

  if (rememberMe) {
    // Save credentials
    chrome.storage.local.set({ email, password });
  } else {
    // Clear credentials
    chrome.storage.local.remove(["email", "password"]);
  }

  status.textContent = "Logging in...";

  try {
    const response = await chrome.runtime.sendMessage({
      type: "LOGIN",
      email,
      password,
    });

    if (response.success) {
      status.textContent = "✅ Login successful!";
      chrome.tabs.create({ url: "https://www.afrinvestor.com/home" });
    } else {
      status.textContent = "❌ Login failed: " + (response.error || "Unknown error");
      status.classList.add("error");
    }
  } catch (err) {
    status.textContent = "❌ " + err.message;
    status.classList.add("error");
  }
});

const togglePassword = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");

togglePassword.addEventListener("click", () => {
  const type = passwordInput.getAttribute("type") === "password" ? "text" : "password";
  passwordInput.setAttribute("type", type);

  // Toggle the icon
  togglePassword.textContent = type === "password" ? "👁️" : "🙈";
});
