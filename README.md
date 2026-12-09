# ClipShower
Another way to share your clips to the interwebs.

# Usage
**Prerequisites**
- Python 3 to host the service. *(if not docker)*
- Docker *(if docker)*
- A storage server that can handle requests
- Git *(we love git <3)*

## Setting up
Setting up the server for the first time? Ppft, easy! A baby could do this! Probably.. Anyways, here's the commands. Just copy and paste, I guess.

### Docker (reccomended)
```bash
git clone https://git.blueson.tech/daveberry/ClipShower/
cd ClipShower
docker compose up -d
```

### Pure Python
```bash
git clone https://git.blueson.tech/daveberry/ClipShower/
cd ClipShower
python -m venv venv
venv/bin/pip install -r requirements.txt
venv/bin/python src/main.py
```

And then just visit [localhost:25477](http://localhost:25477) to find there's nothing because you haven't put a video in the `videos/` directory yet, lmao. Add videos in, they'll automatically pop up without you needing to restart. Niche, right? I know.

## Updating
Updating so easy, you could cry! You must be in the same directory where you put your clips are, of course. Otherwise this won't work, dummy.

### Docker
```bash
git pull
docker compose up -d --build
```

### Pure Python
```bash
git pull
venv/bin/pip install -r requirements.txt
venv/bin/python src/main.py
```

# Questions
## How does this work?
I was heavily aware on how limited sharing clips was. So, I made a workaround if you placed a query. Here's how it works;

**Queries** -
Lets say for example, you do `?video=Iloveballs.mp4` and send it to Discord. Discord will fetch the HTML of the code and get the metadata required for it. It's a long list of metadata, but you can check it out at [@src/main.py](src/main.py).

**Frontend** -
Frontend was used with Lit and pure Javascript. Since Lit is just a library, you can embed it everywhere. Like this! Template is from [here, by the way](https://git.blueson.tech/daveberry/FlaskIsLIT). The frontend fetches all these things. `/api/get_videos` to get all videos from the `videos/` folder, `/videos/Iloveballs.mp4` to get the raw video, and the query from the index.

## Why this over Medal?
Privacy and control. Instead of Electron being in your ass forever (which Medal uses, by the way), you can use OBS with Replay Buffer to clip your games, dumb displays, and etc. And since Medal is **only** for Windows, this give you an advantage.

## Why is loading so slow?
Because you didn't compress your video! Go to [@video/](video/), and run `bash comp.sh <your_video_here>`. It'll compress just under 20mb. If your video is too big, your video will be terrible quality and will be VERY slow. But if it's small, you're fine.

# Example?
Sure. Here's an example you can look at. [clips.blueson.tech](https://clips.blueson.tech) - This is mine! I share my clips here, and you can take a look around for examples.