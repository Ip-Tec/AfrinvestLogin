chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "LOGIN") {
    loginUser(message.email, message.password).then(sendResponse);
    return true; // keep channel open for async
  }
});

async function loginUser(email, password) {
  const url = "https://www.afrinvestor.com/api/auth/login";

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // ensure cookies are kept
      body: JSON.stringify({ email, password }),
    });

    const text = await res.text();

    let data = null;
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = { raw: text };
    }

    const success = data?.success || data?.status || res.ok;

    if (!success) {
      throw new Error(data?.message || "Invalid credentials");
    }

    await chrome.storage.local.set({ afrinvestUser: data });

    try {
      const cookies = await chrome.cookies.getAll({
        domain: "www.afrinvestor.com",
      });
      await chrome.storage.local.set({ afrinvestCookies: cookies });
    } catch (cookieErr) {
      // Suppress cookie errors in production
    }

    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message || "Login failed" };
  }
}
