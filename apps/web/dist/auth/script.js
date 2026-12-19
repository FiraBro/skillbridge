document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const messageEl = document.getElementById("message");

  const showMessage = (msg, type = "error") => {
    if (!messageEl) return;
    messageEl.textContent = msg;
    messageEl.className = `message ${type}`;
    messageEl.style.display = "block";
  };

  const clearMessage = () => {
    if (!messageEl) return;
    messageEl.style.display = "none";
    messageEl.className = "message";
  };

  const setLoading = (form, isLoading) => {
    const btn = form.querySelector('button[type="submit"]');
    if (isLoading) {
      btn.classList.add("loading");
      btn.disabled = true;
    } else {
      btn.classList.remove("loading");
      btn.disabled = false;
    }
  };

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearMessage();

      const email = loginForm.email.value;
      const password = loginForm.password.value;

      setLoading(loginForm, true);

      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok && data.data && data.data.token) {
          const { user, token } = data.data;
          localStorage.setItem("sb_token", token);
          localStorage.setItem("sb_user", JSON.stringify(user));

          showMessage("Login successful! Redirecting...", "success");

          // Role-based redirection logic
          let redirectUrl = "/dashboard";
          if (user.role === "client") redirectUrl = "/company-dashboard";
          else if (user.role === "admin") redirectUrl = "/admin";

          setTimeout(() => (window.location.href = redirectUrl), 1000);
        } else {
          showMessage(
            data.message || "Login failed. Please check your credentials.",
          );
        }
      } catch (error) {
        showMessage("Connection error. Please try again later.");
      } finally {
        setLoading(loginForm, false);
      }
    });
  }

  if (registerForm) {
    // Role Selection Logic
    const roleCards = registerForm.querySelectorAll(".role-card");
    roleCards.forEach((card) => {
      card.addEventListener("click", () => {
        roleCards.forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        card.querySelector('input[type="radio"]').checked = true;
      });
    });

    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearMessage();

      const name = registerForm.name.value;
      const email = registerForm.email.value;
      const password = registerForm.password.value;
      const confirmPassword = registerForm.confirmPassword.value;
      const role = registerForm.role.value;

      if (password !== confirmPassword) {
        showMessage("Passwords do not match.");
        return;
      }

      setLoading(registerForm, true);

      try {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            confirmPassword,
            role,
          }),
        });

        const data = await response.json();

        if (response.ok && data.data && data.data.token) {
          const { user, token } = data.data;
          localStorage.setItem("sb_token", token);
          localStorage.setItem("sb_user", JSON.stringify(user));

          showMessage(
            "Registration successful! Redirecting to your dashboard...",
            "success",
          );

          // Role-based redirection logic
          let redirectUrl = "/dashboard";
          if (user.role === "client") redirectUrl = "/company-dashboard";
          else if (user.role === "admin") redirectUrl = "/admin";

          setTimeout(() => (window.location.href = redirectUrl), 1500);
        } else {
          showMessage(data.message || "Registration failed.");
        }
      } catch (error) {
        showMessage("Connection error. Please try again later.");
      } finally {
        setLoading(registerForm, false);
      }
    });
  }
});
