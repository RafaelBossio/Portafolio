export function initCertificateModal({
	modalSelector = "#cert-modal",
	triggerSelector = "[data-cert-src]",
} = {}) {
	const modal = document.querySelector(modalSelector);
	if (!modal || typeof modal.showModal !== "function") return;

	const titleEl = modal.querySelector("#cert-modal-title");
	const imageEl = modal.querySelector("#cert-modal-img");
	const closeBtn = modal.querySelector(".cert-modal__close");

	let lastTrigger = null;

	const openModal = (trigger) => {
		const src = trigger.dataset.certSrc;
		if (!src) return;

		const title = trigger.dataset.certTitle || "Certificado";
		const img = trigger.querySelector("img");
		const alt = img?.alt || title;

		lastTrigger = trigger;
		if (titleEl) titleEl.textContent = title;
		if (imageEl) {
			imageEl.src = src;
			imageEl.alt = alt;
		}

		if (!modal.open) {
			modal.showModal();
		}
	};

	const closeModal = () => {
		if (modal.open) {
			modal.close();
		}
	};

	document.addEventListener("click", (event) => {
		const trigger = event.target.closest(triggerSelector);
		if (trigger) {
			openModal(trigger);
		}
	});

	closeBtn?.addEventListener("click", closeModal);

	// Cerrar al hacer clic en el backdrop (fuera de .cert-modal__box)
	modal.addEventListener("click", (event) => {
		if (event.target === modal) {
			closeModal();
		}
	});

	// Limpiar imagen y devolver el foco al botón que abrió el visor
	modal.addEventListener("close", () => {
		if (imageEl) {
			imageEl.src = "";
			imageEl.alt = "";
		}
		lastTrigger?.focus();
		lastTrigger = null;
	});
}
