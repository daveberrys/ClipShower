import { LitElement, html } from "lit";

export default class Topbar extends LitElement {
    createRenderRoot() {
        return this;
    }

    render() {
        return html`
            <article class="tp">
                <h3>ClipShower</h3>
                <!--<button><i>add</i> Upload a clip</button>-->
            </article>
            
            <style>
                cus-topbar .tp {
                    display: flex;
                    flex-direction: row;
                    justify-content: space-between;
                    align-items: center;
                    border-radius: 0;

                    @media screen and (max-width: 768px) {
                        flex-direction: column;
                    }
                }
            </style>
        `
    }
}

customElements.define("cus-topbar", Topbar);