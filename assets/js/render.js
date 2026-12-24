import { CERTIFICATES } from "./data/certificates.js";
import { PROJECTS } from "./data/projects.js";
import { SKILLS } from "./data/skills.js";

export function renderSkills(
	containerSelector = ".skills__box",
	items = SKILLS,
) {
	const container = document.querySelector(containerSelector);
	if (!container) return;

	const fragment = document.createDocumentFragment();

	items.forEach((skill) => {
		const li = document.createElement("li");
		li.className = `skills__item ${skill.modifier ?? ""}`.trim();

		const img = document.createElement("img");
		img.src = skill.icon;
		img.alt = skill.alt;
		img.loading = "lazy";

		const title = document.createElement("h3");
		title.textContent = skill.name;

		li.append(img, title);
		fragment.appendChild(li);
	});

	container.replaceChildren(fragment);
}

export function renderCertificates(
	containerSelector = ".formacion__contenido",
	items = CERTIFICATES,
) {
	const container = document.querySelector(containerSelector);
	if (!container) return;

	const fragment = document.createDocumentFragment();

	items.forEach((cert) => {
		const button = document.createElement("button");
		button.type = "button";
		button.className = "formacion__item";
		button.dataset.certSrc = cert.fullSrc;
		button.dataset.certTitle = cert.title;

		const img = document.createElement("img");
		img.src = cert.thumb;
		img.alt = cert.alt;
		img.className = "formacion__imagen";
		img.loading = "lazy";

		const title = document.createElement("span");
		title.className = "formacion__titulo";
		title.textContent = cert.title;

		button.append(img, title);
		fragment.appendChild(button);
	});

	container.replaceChildren(fragment);
}

export function renderProjects(
	containerSelector = ".insignias",
	items = PROJECTS,
) {
	const container = document.querySelector(containerSelector);
	if (!container) return;

	const fragment = document.createDocumentFragment();

	items.forEach((project) => {
		const li = document.createElement("li");
		li.className = "tarjeta";

		const link = document.createElement("a");
		link.href = project.url;
		link.target = "_blank";
		link.rel = "noopener noreferrer";

		const card = document.createElement("div");
		card.className = "insignia";

		const img = document.createElement("img");
		img.className = "imagen_insignia";
		img.src = project.badge;
		img.alt = project.alt;
		img.loading = "lazy";

		const text = document.createElement("p");
		text.className = "info_insignia";

		const span = document.createElement("span");
		span.textContent = project.name;

		text.append(`${project.description} `, span);
		card.append(img, text);
		link.appendChild(card);
		li.appendChild(link);
		fragment.appendChild(li);
	});

	container.replaceChildren(fragment);
}

export function renderPortfolioSections() {
	renderSkills();
	renderCertificates();
	renderProjects();
}
