import { LitElement, html } from "lit";
import { get_videos } from "../lib/api.js";
import { format_size } from "../lib/format.js";
import "./dialog/video_view.js";

export default class Videos extends LitElement {
    createRenderRoot() { return this; }
    static properties = {
        videos: { state: true },
        copied: { state: true },
    }

    constructor() {
        super();
        this.copied = null;
    }

    async _get_videos() {
        this.videos = await get_videos()
    }

    _open_video(video) {
        this.querySelector("cus-videoview").open(video);
    }

    async _copy_link(event, video) {
        event.stopPropagation();

        const url = new URL(window.location.href);
        url.searchParams.set("video", video.name);

        try {
            await navigator.clipboard.writeText(url.toString());
        } catch {
            const field = document.createElement("textarea");
            field.value = url.toString();
            field.setAttribute("readonly", "");
            field.style.position = "fixed";
            field.style.top = "-1000px";
            document.body.append(field);
            field.select();
            document.execCommand("copy");
            field.remove();
        }

        this.copied = video.name;
        clearTimeout(this._copied_timer);
        this._copied_timer = setTimeout(() => {
            this.copied = null;
        }, 1500);
    }

    connectedCallback() {
        super.connectedCallback();
        this._get_videos()
    }

    disconnectedCallback() {
        clearTimeout(this._copied_timer);
        super.disconnectedCallback();
    }

    render() {
        return html`
            <div class="main">
                ${(this.videos ?? []).map((video) => html`
                    <article @click=${() => this._open_video(video)}>
                        <section class="left">
                            <span class="bigText">${video.name}</span>
                            <section class="texts">
                                <span>${new Date(video.date).toLocaleDateString()}</span>
                                -
                                <span>${format_size(video.size)}</span>
                            </section>
                        </section>

                        <button
                            class="small"
                            title="Copy a link to this video"
                            @click=${(event) => this._copy_link(event, video)}
                        >
                            <i>${this.copied === video.name ? "check" : "link"}</i>
                            ${this.copied === video.name ? "Copied" : "Copy link"}
                        </button>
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
                        flex-direction: row;
                        justify-content: space-between;
                        align-items: center;
                        width: 100%;
                        cursor: pointer;

                        .left {
                            display: flex;
                            flex-direction: column;
                        }

                        .texts{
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
