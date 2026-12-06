import { LitElement, html } from "lit";
import "../components/topbar.js";
import "../components/videos.js";

export default class HomePage extends LitElement {
    render() {
        return html`
            <cus-topbar></cus-topbar>
            <cus-videos></cus-videos>
        `;
    }
}
