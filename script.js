let songs = [];
let currFolder = "";
let currentsong = new Audio();

/* =========================
   Utility
========================= */
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

//fetch song
async function getsongs(folder) {
    currFolder = folder;

    const res = await fetch(`http://127.0.0.1:3000/${folder}/`);
    const html = await res.text();

    const div = document.createElement("div");
    div.innerHTML = html;

    const links = div.getElementsByTagName("a");
    songs = [];

    for (const link of links) {
        let href = link.getAttribute("href");
        if (!href) continue;

        href = href.replace(/%5C/gi, "/").replace(/\\/g, "/");

        if (href.toLowerCase().endsWith(".mp3")) {
            const fullURL = new URL(href, `http://127.0.0.1:3000/${folder}/`).href;
            songs.push(fullURL);
        }
    }

    //song list render
    const songul = document.querySelector(".songlist ul");
    songul.innerHTML = "";

    for (const song of songs) {
        songul.innerHTML += `
            <li>
                <img class="invert" src="img/music.svg">
                <div class="info">
                    <div>${decodeURIComponent(song.split("/").pop())}</div>
                    <div></div>
                </div>
                <div class="playnow">
                    <span>Play Now</span>
                    <img class="invert" src="img/play.svg">
                </div>
            </li>
        `;
    }

    Array.from(songul.children).forEach((li, index) => {
        li.addEventListener("click", () => playmusic(songs[index]));
    });

    return songs;
}

  // Play Music
function playmusic(track, pause = false) {
    currentsong.src = track;

    if (!pause) {
        currentsong.play();
        play.src = "img/pause.svg";
    }

    document.querySelector(".songinfo").innerHTML =
        decodeURIComponent(track.split("/").pop());
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
}

//main
async function main() {
    await getsongs("songs/ncs");
    playmusic(songs[0], true);

    play.addEventListener("click", () => {
        if (currentsong.paused) {
            currentsong.play();
            play.src = "img/pause.svg";
        } else {
            currentsong.pause();
            play.src = "img/play.svg";
        }
    });

    currentsong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =
            `${secondsToMinutesSeconds(currentsong.currentTime)} / 
             ${secondsToMinutesSeconds(currentsong.duration)}`;

        document.querySelector(".circle").style.left =
            (currentsong.currentTime / currentsong.duration) * 100 + "%";
    });

    document.querySelector(".seakbar").addEventListener("click", (e) => {
        const percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentsong.currentTime = (currentsong.duration * percent) / 100;
    });

    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    previous.addEventListener("click", () => {
        const index = songs.indexOf(currentsong.src);
        if (index > 0) playmusic(songs[index - 1]);
    });

    next.addEventListener("click", () => {
        const index = songs.indexOf(currentsong.src);
        if (index < songs.length - 1) playmusic(songs[index + 1]);
    });

    document.querySelector(".range input").addEventListener("change", (e) => {
        currentsong.volume = e.target.value / 100;
    });

    Array.from(document.querySelectorAll(".card")).forEach(card => {
        card.addEventListener("click", async () => {
            await getsongs(`songs/${card.dataset.folder}`);
            playmusic(songs[0], true);
        });
    });
}

main();
