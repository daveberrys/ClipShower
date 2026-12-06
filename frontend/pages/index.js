import { LitElement, html, css } from "lit";
import "../components/RandomComponent.js";

export default class HomePage extends LitElement {
    static styles = css`
        h1 {
            color: var(--accent);
        }

        a {
            color: var(--accent);
        }
    `;

    render() {
        return html`
            <h1>Flask is LIT!</h1>
            <span>Welcome to FiL! A Flask-hosted website with Lit.</span> <br/>
            <span>All your familiarities with JavaScript and Python will combine here.</span> <br/>
            <span>In the meantime, <a href="/docs/hello">check out this page</a>!</span>

            <div style="margin-top: 10px;">
                <random-component></random-component>
            </div>
        `;
    }
}