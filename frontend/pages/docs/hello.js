import { LitElement, html, css } from "lit";
import "../../components/ThingsILike.js";

export default class HelloPage extends LitElement {
    static styles = css`
        h1 {
            color: var(--accent);
        }

        a {
            color: var(--accent);
        }

        code {
            color: var(--accent)
        }
    `;

    render() {
        return html`
            <h1>Hello there!</h1>
            <span>This is a nested page living at <code>/docs/hello.js</code>.</span> <br/>
            <span>Pretty cool right? And the best part?</span> <br/>
            <span>You don't have seperate codebases.</span> <br/>
            <a href="/">You can go back now!</a>

            <div style="margin-top: 10px;">
                <things-i-like></things-i-like>
            </div>
        `;
    }
}