import { LitElement, html } from "lit";
import { video_url } from "../../lib/api.js";

export default class VideoView extends LitElement {
    createRenderRoot() {
        return this;
    }

    static properties = {
        video: { attribute: false },
    };

    constructor() {
        super();
        this.video = null;
    }

    connectedCallback() {
        super.connectedCallback();
        window.addEventListener("popstate", this._handle_popstate);
    }

    disconnectedCallback() {
        window.removeEventListener("popstate", this._handle_popstate);
        super.disconnectedCallback();
    }

    firstUpdated() {
        this._handle_popstate();
    }

    open(video, push = true) {
        if (!video) {
            return;
        }

        this.video = video;

        const dialog = this.renderRoot.querySelector("dialog");
        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        if (push) {
            const url = new URL(window.location.href);
            if (url.searchParams.get("video") !== video.name) {
                url.searchParams.set("video", video.name);
                history.pushState({ video: video.name }, "", url.toString());
            }
        }
    }

    close() {
        this.renderRoot.querySelector("dialog")?.close();
    }

    _on_close() {
        this.renderRoot.querySelector("video")?.pause();

        const url = new URL(window.location.href);
        if (url.searchParams.has("video")) {
            url.searchParams.delete("video");
            history.replaceState({}, "", url.toString());
        }
    }

    _handle_popstate = () => {
        const name = new URLSearchParams(window.location.search).get("video");
        const dialog = this.renderRoot.querySelector("dialog");

        if (!dialog) {
            return;
        }

        if (name) {
            this.open({ name }, false);
        } else if (dialog.open) {
            dialog.close();
        }
    };

    render() {
        return html`
            <dialog class="max" @close=${() => this._on_close()}>
                <header>
                    <button class="circle transparent" @click=${() => this.close()}>
                        <i>close</i>
                    </button>
                    <span class="bigText">${this.video?.name ?? "Video"}</span>
                </header>

                ${this.video
                    ? html`<video controls src=${video_url(this.video.name)}></video>`
                    : ""}
            </dialog>

            <style>
                cus-videoview {
                    header {
                        display: flex;
                        gap: 0.4rem;
                        align-items: center;
                    }

                    video {
                        width: 100%;
                        border-radius: 8px;
                    }
                }
            </style>
        `;
    }
}

customElements.define("cus-videoview", VideoView);
