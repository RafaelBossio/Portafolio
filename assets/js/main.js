import { initContact } from "./contacto.js";
import { initMenu } from "./menu.js";
import { initCertificateModal } from "./modal.js";
import { renderPortfolioSections } from "./render.js";

document.addEventListener("DOMContentLoaded", () => {
	initMenu();
	renderPortfolioSections();
	initCertificateModal();
	initContact({
		contactEmail: "mensajeria.ravb@gmail.com",
		endpoint: "https://formspree.io/f/xjyrjber",
	});
});
