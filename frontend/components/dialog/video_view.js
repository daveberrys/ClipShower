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

    open(video) {
        this.video = video;
        this.renderRoot.querySelector("dialog").showModal();
    }

    close() {
        this.renderRoot.querySelector("dialog").close();
    }

    _on_close() {
        this.renderRoot.querySelector("video")?.pause();
    }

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
