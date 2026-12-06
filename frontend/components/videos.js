import { LitElement, html } from "lit";

export default class Videos extends LitElement {
    createRenderRoot() {
        return this;
    }

    render() {
        return html`
            <div class="main">
                <div style="opacity: 0;">.</div>
                <article>
                    <h4>Video Here</h4>
                    <section>
                        <span>12/12/2026</span>
                        <span>69MB</span>
                    </section>
                </article>
                <article>
                    <h4>Video Here</h4>
                    <section>
                        <span>12/12/2026</span>
                        <span>69MB</span>
                    </section>
                </article>
                <article>
                    <h4>Video Here</h4>
                    <section>
                        <span>12/12/2026</span>
                        <span>69MB</span>
                    </section>
                </article>
                <article>
                    <h4>Video Here</h4>
                    <section>
                        <span>12/12/2026</span>
                        <span>69MB</span>
                    </section>
                </article>
                <article>
                    <h4>Video Here</h4>
                    <section>
                        <span>12/12/2026</span>
                        <span>69MB</span>
                    </section>
                </article>
                <article>
                    <h4>Video Here</h4>
                    <section>
                        <span>12/12/2026</span>
                        <span>69MB</span>
                    </section>
                </article>
                <article>
                    <h4>Video Here</h4>
                    <section>
                        <span>12/12/2026</span>
                        <span>69MB</span>
                    </section>
                </article>
            </div>
            
            <style>
                cus-videos .main {
                    display: flex;
                    flex-direction: row;
                    align-items: center;
                    padding: 1rem;
                    gap: 0.4rem;
                    flex-wrap: wrap;

                    @media screen and (max-width: 768px) {
                        flex-direction: column;
                    }

                    article {
                        display: flex;
                        flex-direction: column;
                        width: 100%;

                        section {
                            display: flex;
                            flex-direction: row;
                            gap: 0.4rem;
                            opacity: 0.5;
                        }
                    }
                }
            </style>
        `
    }
}

customElements.define("cus-videos", Videos);