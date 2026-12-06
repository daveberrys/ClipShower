import { LitElement, html } from "lit";
import { get_videos } from "../lib/api.js";

function format_size(bytes) {
    const units = ["B", "KB", "MB", "GB"];
    let i = 0;

    while (bytes >= 1024 && i < units.length - 1) {
        bytes /= 1024;
        i++;
    }

    return `${bytes.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export default class Videos extends LitElement {
    createRenderRoot() { return this; }
    static properties = {
        videos: { state: true },
    }

    async _get_videos() {
        this.videos = await get_videos()
    }

    connectedCallback() {
        super.connectedCallback();
        this._get_videos()
    }

    render() {
        return html`
            <div class="main">
                ${(this.videos ?? []).map((video) => html`
                    <article>
                        <h4>${video.name}</h4>
                        <section>
                            <span>${new Date(video.date).toLocaleDateString()}</span>
                            -
                            <span>${format_size(video.size)}</span>
                        </section>
                    </article>
                `)}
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