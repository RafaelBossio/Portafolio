const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const DEFAULT_CONTACT_EMAIL = "mensajeria.ravb@gmail.com";

function getFieldError(field) {
	const value = field.value.trim();

	if (field.required && !value) {
		return "Este campo es obligatorio.";
	}

	if (field.type === "email" && value && !EMAIL_REGEX.test(value)) {
		return "Ingresa un correo electrónico válido (ejemplo: nombre@dominio.com).";
	}

	if (field.dataset.minLength) {
		const min = Number(field.dataset.minLength);
		if (value.length < min) {
			return `Escribe al menos ${min} caracteres.`;
		}
	}

	return "";
}

function setFieldState(field, message) {
	const errorId = field.getAttribute("aria-describedby");
	const errorEl = errorId ? document.getElementById(errorId) : null;

	if (message) {
		field.setAttribute("aria-invalid", "true");
		if (errorEl) {
			errorEl.textContent = message;
			errorEl.hidden = false;
		}
	} else {
		field.removeAttribute("aria-invalid");
		if (errorEl) {
			errorEl.textContent = "";
			errorEl.hidden = true;
		}
	}
}

async function copyToClipboard(text) {
	if (navigator.clipboard && window.isSecureContext) {
		await navigator.clipboard.writeText(text);
		return;
	}

	const helper = document.createElement("textarea");
	helper.value = text;
	helper.setAttribute("readonly", "");
	helper.style.position = "fixed";
	helper.style.opacity = "0";
	document.body.appendChild(helper);
	helper.select();

	const copied = document.execCommand("copy");
	document.body.removeChild(helper);

	if (!copied) {
		throw new Error("No se pudo copiar el correo.");
	}
}

function bindCopyButtons(copyButtonSelector, fallbackEmail, announce) {
	const copyButtons = document.querySelectorAll(copyButtonSelector);

	copyButtons.forEach((btn) => {
		const originalLabel = btn.dataset.originalLabel || btn.textContent.trim();
		btn.dataset.originalLabel = originalLabel;
		let resetTimer = null;

		btn.addEventListener("click", async () => {
			const email = btn.dataset.copyEmail?.trim() || fallbackEmail;
			if (!email) return;

			window.clearTimeout(resetTimer);

			try {
				await copyToClipboard(email);
				btn.textContent = "Correo copiado";
				announce(`Correo ${email} copiado al portapapeles.`);
			} catch {
				announce(
					`No se pudo copiar automáticamente. Escríbelo a ${email}.`,
					true,
				);
			} finally {
				resetTimer = window.setTimeout(() => {
					btn.textContent = originalLabel;
				}, 2000);
			}
		});
	});
}

function validateFormFields(fields) {
	let firstInvalidField = null;

	fields.forEach((field) => {
		const error = getFieldError(field);
		setFieldState(field, error);
		if (error && !firstInvalidField) {
			firstInvalidField = field;
		}
	});

	return firstInvalidField;
}

export function initContact({
	formSelector = "#contact-form",
	statusSelector = "#contact-status",
	copyButtonSelector = "[data-copy-email]",
	contactEmail = DEFAULT_CONTACT_EMAIL,
	endpoint = "",
	accessKey = "",
} = {}) {
	const form = document.querySelector(formSelector);
	const statusEl = document.querySelector(statusSelector);

	const announce = (message, isError = false) => {
		if (!statusEl) return;
		statusEl.textContent = message;
		statusEl.dataset.state = isError ? "error" : "success";
	};

	bindCopyButtons(copyButtonSelector, contactEmail, announce);

	if (!form) return;

	const fields = Array.from(
		form.querySelectorAll("input:not([type='hidden']), textarea"),
	).filter((field) => field.name !== "_gotcha" && field.name !== "botcheck");

	fields.forEach((field) => {
		field.addEventListener("blur", () => {
			setFieldState(field, getFieldError(field));
		});

		field.addEventListener("input", () => {
			if (field.getAttribute("aria-invalid") === "true") {
				setFieldState(field, getFieldError(field));
			}
		});
	});

	form.addEventListener("submit", async (event) => {
		event.preventDefault();

		// Honeypot antispam (Formspree: _gotcha / Web3Forms: botcheck)
		const honeypot = form.querySelector(
			'input[name="_gotcha"], input[name="botcheck"]',
		);
		if (honeypot?.value.trim()) {
			announce("Mensaje enviado. Gracias por escribir.");
			form.reset();
			return;
		}

		const firstInvalidField = validateFormFields(fields);
		if (firstInvalidField) {
			announce("Revisa los campos marcados antes de enviar el mensaje.", true);
			firstInvalidField.focus();
			return;
		}

		if (!endpoint) {
			announce(
				`Configura el endpoint del formulario o escríbeme a ${contactEmail}.`,
				true,
			);
			return;
		}

		const submitBtn = form.querySelector('button[type="submit"]');
		const originalBtnText = submitBtn?.textContent || "Enviar mensaje";

		if (submitBtn) {
			submitBtn.disabled = true;
			submitBtn.textContent = "Enviando...";
		}

		const payload = {
			name: form.elements.name?.value.trim() || "",
			email: form.elements.email?.value.trim() || "",
			message: form.elements.message?.value.trim() || "",
			...(accessKey ? { access_key: accessKey } : {}),
		};

		try {
			const response = await fetch(endpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
				},
				body: JSON.stringify(payload),
			});

			const data = await response.json().catch(() => null);

			if (!response.ok) {
				const apiError = Array.isArray(data?.errors)
					? data.errors
							.map((err) => err.message)
							.filter(Boolean)
							.join(" ")
					: "";
				throw new Error(apiError || `HTTP ${response.status}`);
			}

			announce("Mensaje enviado. Gracias por escribir; te responderé pronto.");
			form.reset();
			fields.forEach((field) => setFieldState(field, ""));
		} catch (error) {
			console.error("Error al enviar el formulario:", error);
			announce(
				`No se pudo enviar el mensaje. Intenta de nuevo o escribe a ${contactEmail}.`,
				true,
			);
		} finally {
			if (submitBtn) {
				submitBtn.disabled = false;
				submitBtn.textContent = originalBtnText;
			}
		}
	});
}
