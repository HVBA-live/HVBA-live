document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("kc-register-form")) {
    sessionStorage.removeItem("hvba-terms-accepted");
    return;
  }

  ["firstName", "lastName", "email", "password", "password-confirm"].forEach(
    (id) => {
      document.getElementById(id)?.setAttribute("required", "");
    },
  );
  document.getElementById("password")?.setAttribute("minlength", "12");
  document.querySelectorAll("#kc-register-form input").forEach((input) => {
    input.addEventListener("input", () => {
      if (input.value.trim() === "") return;

      const error = document.getElementById(`input-error-${input.name}`);
      const helper = error?.closest(".pf-v5-c-form__helper-text") ?? error;
      helper?.remove();

      input.removeAttribute("aria-invalid");
      input.closest(".pf-m-error")?.classList.remove("pf-m-error");
    });
  });

  const termsText = document.getElementById("kc-registration-terms-text");
  const checkbox = document.getElementById("termsAccepted");
  const formButtons = document.getElementById("kc-form-buttons");
  const submit = document.querySelector("#kc-form-buttons [type=submit]");

  if (!termsText || !checkbox || !formButtons || !submit) return;

  termsText.closest(".form-group").hidden = true;
  checkbox.closest(".form-group").hidden = true;

  const row = document.createElement("div");
  row.className = "hvba-terms-row";
  row.innerHTML = `
    <span class="hvba-terms-status"></span>
    <button type="button" class="hvba-terms-open">Privacyvoorwaarden lezen</button>
  `;
  formButtons.before(row);

  const overlay = document.createElement("div");
  overlay.className = "hvba-modal-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="hvba-modal" role="dialog" aria-modal="true" aria-labelledby="hvba-modal-title">
      <h2 id="hvba-modal-title">Privacyvoorwaarden</h2>
      <div class="hvba-modal-text"></div>
      <p class="hvba-modal-hint">Scroll naar beneden om te kunnen accepteren.</p>
      <div class="hvba-modal-buttons">
        <button type="button" class="hvba-modal-decline">Weigeren</button>
        <button type="button" class="hvba-modal-accept" disabled>Accepteren</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  overlay.querySelector(".hvba-modal-text").appendChild(termsText);

  const status = row.querySelector(".hvba-terms-status");
  const openButton = row.querySelector(".hvba-terms-open");
  const acceptButton = overlay.querySelector(".hvba-modal-accept");
  const declineButton = overlay.querySelector(".hvba-modal-decline");
  const hint = overlay.querySelector(".hvba-modal-hint");

  const setAccepted = (accepted) => {
    checkbox.checked = accepted;
    submit.disabled = !accepted;
    row.classList.toggle("accepted", accepted);
    status.textContent = accepted
      ? "✓ Je hebt de privacyvoorwaarden geaccepteerd."
      : "Je moet de privacyvoorwaarden nog accepteren.";

    if (accepted) {
      sessionStorage.setItem("hvba-terms-accepted", "1");
    } else {
      sessionStorage.removeItem("hvba-terms-accepted");
    }
  };

  const checkScrolledToBottom = () => {
    if (
      termsText.scrollTop + termsText.clientHeight >=
      termsText.scrollHeight - 5
    ) {
      acceptButton.disabled = false;
      hint.hidden = true;
    }
  };

  const openModal = () => {
    overlay.hidden = false;
    checkScrolledToBottom();
    acceptButton.focus();
  };

  const closeModal = () => {
    overlay.hidden = true;
    openButton.focus();
  };

  openButton.addEventListener("click", openModal);
  termsText.addEventListener("scroll", checkScrolledToBottom);

  acceptButton.addEventListener("click", () => {
    setAccepted(true);
    closeModal();
  });

  declineButton.addEventListener("click", () => {
    setAccepted(false);
    closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) {
      closeModal();
    }
  });

  if (sessionStorage.getItem("hvba-terms-accepted") === "1") {
    setAccepted(true);
    acceptButton.disabled = false;
    hint.hidden = true;
  } else {
    setAccepted(false);
  }
});
