import { LitElement, html, css } from "lit";

export default class RandomComponent extends LitElement {
    static properties = {
        current_time: { state: true },
    };

    static styles = css`
        .component {
            border: 2px dotted var(--accent);
            padding: 8px 10px;
            border-radius: 12px;
        }
    `;

    formatDate() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
    }

    connectedCallback() {
        super.connectedCallback();
        this.current_time = this.formatDate();
        this._timer = setInterval(() => {
            this.current_time = this.formatDate();
        }, 1000);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        clearInterval(this._timer);
    }

    render() {
        return html`
            <div class="component">
                This is a component being rendered at @frontend/components/RandomComponent.js <br/>
                Pretty nifty when you don't want your code to be cluttered EVERYWHERE. <br/>
                Anyways, the currently it's; ${this.current_time}
            </div>
        `;
    }
}

customElements.define("random-component", RandomComponent);