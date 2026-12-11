document.addEventListener("DOMContentLoaded", () => {
  // Set current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Copy to clipboard functionality
  const toast = document.getElementById("toast");
  const copyButtons = document.querySelectorAll(".copy-btn");

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 2200);
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const textToCopy = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(textToCopy);
        showToast(`Copied: ${textToCopy}`);
      } catch (err) {
        // Fallback for older browsers
        const tempInput = document.createElement("input");
        tempInput.value = textToCopy;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showToast(`Copied: ${textToCopy}`);
      }
    });
  });

  // Contact form handling (sends to relvinador.web@gmail.com via FormSubmit AJAX endpoint)
  const contactForm = document.getElementById("contact-form");
  const feedbackEl = document.getElementById("form-feedback");
  const submitBtn = document.getElementById("submit-btn");

  function setFeedback(text, isError = false) {
    feedbackEl.textContent = text;
    feedbackEl.classList.toggle("feedback-error", isError);
    feedbackEl.classList.remove("hidden");
  }

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("sender-name").value.trim();
      const email = document.getElementById("sender-email").value.trim();
      const message = document.getElementById("sender-message").value.trim();

      if (!name || !message) {
        setFeedback("Please enter both your name and a message before sending.", true);
        return;
      }

      const originalBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";

      try {
        const payload = {
          name,
          message,
          _subject: `New message from ${name} (Portfolio)`,
          _captcha: "false"
        };
        if (email) {
          payload.email = email;
          payload._replyto = email;
        }

        const response = await fetch("https://formsubmit.co/ajax/relvinador.web@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && (data.success === "true" || data.success === true || !("success" in data))) {
          setFeedback(`Thanks, ${name}! Your message has been sent to relvinador.web@gmail.com.`, false);
          contactForm.reset();
        } else {
          setFeedback(
            data.message || "Could not send right now. If this is your first test, check relvinador.web@gmail.com to activate FormSubmit.",
            true
          );
        }
      } catch (err) {
        setFeedback("Network error while sending. Please check your connection or email relvinador.web@gmail.com directly.", true);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    });
  }
});
