import { LitElement, html } from "lit";
import { get_videos } from "../lib/api.js";
import { format_size } from "../lib/format.js";
import "./dialog/video_view.js";

export default class Videos extends LitElement {
    createRenderRoot() { return this; }
    static properties = {
        videos: { state: true },
    }

    async _get_videos() {
        this.videos = await get_videos()
    }

    _open_video(video) {
        this.querySelector("cus-videoview").open(video);
    }

    connectedCallback() {
        super.connectedCallback();
        this._get_videos()
    }

    render() {
        return html`
            <div class="main">
                ${(this.videos ?? []).map((video) => html`
                    <article @click=${() => this._open_video(video)}>
                        <h4>${video.name}</h4>
                        <section>
                            <span>${new Date(video.date).toLocaleDateString()}</span>
                            -
                            <span>${format_size(video.size)}</span>
                        </section>
                    </article>
                `)}
            </div>

            <cus-videoview></cus-videoview>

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
                        cursor: pointer;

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