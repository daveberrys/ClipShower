import { LitElement, html, css } from "lit";

export default class ThingsILike extends LitElement {
    static properties = {
        things_i_like: { state: true },
        new_thing: { state: true },
    };

    constructor() {
        super();
        this.things_i_like = [];
        this.new_thing = "";
        this.loadThingsILike();
    }

    static styles = css`
        .component {
            border: 2px dotted var(--accent);
            padding: 8px 10px;
            border-radius: 12px;
        }

        .flex {
            display: flex;
            width: 100%;
            gap: 4px;

            &.center {
                justify-content: center;
                align-items: center;
            }

            &.space {
                justify-content: space-between;
            }

            &.padded {
                padding: 8px 14px;
            }
        }

        button, input {
            padding: 4px 8px;
            outline: none;
            background: none;
            color: var(--fg);
            border: 2px dotted var(--accent);
            border-radius: 12px;

            &.danger {
                color: #fc3f42;
                margin-right: 22px;
                border-color: #fc3f42;
            }
        }

        .empty {
            color: var(--fg);
            opacity: 0.6;
        }

        .bigText {
            font-size: 2rem;
            font-weight: bold;
        }
    `;

    async loadThingsILike() {
        /*
         * This function loads the things I like into the component.
         * It runs in the background so the page can render immediately.
         */
        try {
            const res = await fetch("/api/thingilike/");
            this.things_i_like = await res.json()
        } catch (error) {
            console.error("Failed to load things I like:", error);
        }
    }

    onNewThingInput(event) {
        /*
         * This function keeps the input box in sync with the component.
         */
        this.new_thing = event.target.value;
    }

    async addThingsILike() {
        /*
         * This function sends the new thing to the backend so it gets added to the list.
         */

        if (!this.new_thing) return;
        try {
            await fetch("/api/thingilike/change", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "add", title: this.new_thing }),
            });
            this.new_thing = "";
            this.loadThingsILike();
        } catch (error) {
            console.error("Failed to add things I like:", error);
        }
    }

    async deleteThingsILike(id) {
        /*
         * This function tells the backend to remove the thing with this id from the list.
         */
        try {
            await fetch("/api/thingilike/change", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "delete", id: id }),
            });
            this.loadThingsILike();
        } catch (error) {
            console.error("Failed to delete things I like:", error);
        }
    }

    render() {
        return html`
            <div class="component">
                <div class="flex center space">
                    <div>
                        <span class="bigText">Things I like</span> <br/>
                        <span>This is using Flask SQLAlchemy!</span>
                    </div>
                    <div>
                        <input
                            type="text"
                            .value="${this.new_thing}"
                            @input="${this.onNewThingInput}"
                        />
                        <button @click="${this.addThingsILike}">
                            +
                        </button>
                    </div>
                </div>
                ${this.things_i_like.length === 0
                    ? html`
                        <p class="empty">Nothing here yet. Add something you like!</p>
                    ` : html`
                        <div>
                            ${this.things_i_like.map((thing) => html`
                                <div class="flex center space padded">
                                    <span>${thing.name}</span>
                                    <button class="danger" @click="${() => this.deleteThingsILike(thing.id)}">
                                        X
                                    </button>
                                </div>
                            `)}
                        </div>
                    `
                }
            </div>
        `;
    }
}

customElements.define("things-i-like", ThingsILike);