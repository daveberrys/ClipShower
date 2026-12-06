export function video_url(name) {
    return `/videos/${encodeURIComponent(name)}`;
}

export async function get_videos() {
    const res = await fetch("/api/get_videos", { method: "GET" })
        .catch((e) => { throw new Error("Could not fetch videos.") })
    const dat = await res.json()

    console.log(dat)
    return dat
}