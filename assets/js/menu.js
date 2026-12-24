export function initMenu() {
	const nav = document.querySelector(".navegacion");
	const toggle = nav?.querySelector(".nav-toggle");
	if (!toggle) return;

	const setOpen = (open) => {
		nav.classList.toggle("is-open", open);
		toggle.setAttribute("aria-expanded", String(open));
		toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
	};

	// Sin JavaScript el menú queda visible; con JavaScript se vuelve plegable
	nav.classList.add("has-toggle");

	toggle.addEventListener("click", () => {
		setOpen(!nav.classList.contains("is-open"));
	});

	nav.addEventListener("click", (event) => {
		if (event.target.closest("a")) setOpen(false);
	});

	document.addEventListener("click", (event) => {
		if (!nav.contains(event.target)) setOpen(false);
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && nav.classList.contains("is-open")) {
			setOpen(false);
			toggle.focus();
		}
	});
}
