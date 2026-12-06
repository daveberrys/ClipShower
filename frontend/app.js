import { render } from "lit";

const app = document.getElementById("app");
const pages = window.PAGES || {};
const current_path = window.location.pathname;
const page_module_url = pages[current_path] || pages["/404"];

async function load_page() {
    if (!page_module_url) {
        render(document.createTextNode("Page not found."), app);
        return;
    }

    try {
        const module = await import(page_module_url);
        const page_class = module.default;

        class BeerCssPage extends page_class {
            createRenderRoot() {
                return this;
            }
        }

        customElements.define("lit-page", BeerCssPage);
        render(document.createElement("lit-page"), app);
    } catch (error) {
        console.error("Failed to load page:", error);
        render(document.createTextNode("Something went wrong loading this page."), app);
    }
}

load_page();