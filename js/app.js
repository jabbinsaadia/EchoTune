// =====================================
// ECHOTUNE - MAIN JAVASCRIPT
// =====================================


// =====================================
// NAVBAR SCROLL
// =====================================

window.addEventListener("scroll", () => {

    const navbar = document.querySelector(".custom-navbar");

    if (navbar) {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
    }

});


// =====================================
// ELEMENTS
// =====================================

const filterButtons = document.querySelectorAll(".filter-btn");
const songItems = document.querySelectorAll(".song-item");
const searchInput = document.getElementById("searchInput");

const heartIcons = document.querySelectorAll(".song-info i");

const playerImage = document.getElementById("playerImage");
const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");
const audioPlayer = document.getElementById("audioPlayer");
const playerProgress = document.getElementById("playerProgress");

const playIcon = document.querySelector(".play-icon");
const playerIcons = document.querySelector(".player-icons");

const previousBtn = playerIcons
    ? playerIcons.children[0]
    : null;

const nextBtn = playerIcons
    ? playerIcons.children[2]
    : null;


// =====================================
// SEARCH + FILTER
// =====================================

let currentFilter = "All";
let currentSearch = "";

function filterAndSearchSongs() {

    songItems.forEach(song => {

        const title = (song.dataset.title || "").toLowerCase();
        const artist = (song.dataset.artist || "").toLowerCase();
        const genre = song.dataset.genre || "";

        const matchesSearch =
            title.includes(currentSearch) ||
            artist.includes(currentSearch);

        const matchesFilter =
            currentFilter === "All" ||
            genre === currentFilter;

        if (matchesSearch && matchesFilter) {

            song.style.display = "";

        } else {

            song.style.display = "none";

        }

    });

}


// =====================================
// GENRE FILTER
// =====================================

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        filterAndSearchSongs();

    });

});


// =====================================
// LIVE SEARCH
// =====================================

if (searchInput) {

    searchInput.addEventListener("input", function () {

        currentSearch = this.value
            .toLowerCase()
            .trim();

        filterAndSearchSongs();

    });

}


// =====================================
// FAVORITES
// =====================================

const favoritesLink = document.getElementById("favoritesLink");

let showingFavorites = false;


// =====================================
// FAVORITE TOGGLE
// =====================================

heartIcons.forEach(icon => {

    icon.addEventListener("click", function (e) {

        e.stopPropagation();

        this.classList.toggle("bi-heart");
        this.classList.toggle("bi-heart-fill");

        if (showingFavorites) {
            showFavoriteSongs();
        }

    });

});


// =====================================
// SHOW FAVORITES
// =====================================

function showFavoriteSongs() {

    showingFavorites = true;

    const emptyFavorites =
        document.getElementById("emptyFavorites");

    let favoriteCount = 0;

    songItems.forEach(song => {

        const heart =
            song.querySelector(".song-info i");

        if (
            heart &&
            heart.classList.contains("bi-heart-fill")
        ) {

            song.style.display = "";
            favoriteCount++;

        } else {

            song.style.display = "none";

        }

    });


    if (emptyFavorites) {

        emptyFavorites.style.display =
            favoriteCount === 0 ? "block" : "none";

    }

}


// =====================================
// SHOW ALL SONGS
// =====================================

function showAllSongs() {

    showingFavorites = false;

    const emptyFavorites =
        document.getElementById("emptyFavorites");

    if (emptyFavorites) {
        emptyFavorites.style.display = "none";
    }

    filterAndSearchSongs();

}

// =====================================
// FAVORITES NAVIGATION
// =====================================

if (favoritesLink) {

    favoritesLink.addEventListener("click", () => {
        showFavoriteSongs();
    });

}


// =====================================
// DISCOVER NAVIGATION
// =====================================

const discoverLink =
    document.getElementById("discoverLink");

if (discoverLink) {

    discoverLink.addEventListener("click", () => {
        showAllSongs();
    });

}
// =====================================
// MUSIC PLAYER
// =====================================

const trendingSongs = [...songItems];

let currentSongIndex = 0;
let isPlaying = false;
let progressTimer = null;


// =====================================
// UPDATE PLAY ICON
// =====================================

function updatePlayIcon() {

    if (!playIcon) return;

    if (isPlaying) {

        playIcon.classList.remove("bi-play-circle-fill");
        playIcon.classList.add("bi-pause-circle-fill");

    } else {

        playIcon.classList.remove("bi-pause-circle-fill");
        playIcon.classList.add("bi-play-circle-fill");

    }

}


// =====================================
// LOAD SONG
// =====================================

function loadSong(index) {

    if (!trendingSongs.length) return;

    if (index < 0) {
        index = trendingSongs.length - 1;
    }

    if (index >= trendingSongs.length) {
        index = 0;
    }

    currentSongIndex = index;

    const song = trendingSongs[currentSongIndex];

    if (!song) return;


    // Update player information

    if (playerImage) {
        playerImage.src = song.dataset.image;
    }

    if (playerTitle) {
        playerTitle.textContent = song.dataset.title;
    }

    if (playerArtist) {
        playerArtist.textContent = song.dataset.artist;
    }


    // Reset progress

    if (playerProgress) {
        playerProgress.style.width = "0%";
    }


    // Remove previous active cards

    trendingSongs.forEach(item => {

        const card = item.querySelector(".song-card");

        if (card) {
            card.classList.remove("active");
        }

    });


    // Add active class

    const activeCard = song.querySelector(".song-card");

    if (activeCard) {
        activeCard.classList.add("active");
    }

}


// =====================================
// PLAY
// =====================================

function playSong() {

    const song = trendingSongs[currentSongIndex];

    if (!song) return;

    const previewUrl = song.dataset.preview;

    if (!previewUrl) {
        console.warn("No audio preview available.");
        return;
    }

    audioPlayer.src = previewUrl;

    audioPlayer.play()
        .then(() => {

            isPlaying = true;
            updatePlayIcon();
            startProgress();

        })
        .catch(error => {

            console.error("Audio playback failed:", error);

        });

}

// =====================================
// PAUSE
// =====================================
function pauseSong() {

    if (audioPlayer) {
        audioPlayer.pause();
    }

    isPlaying = false;

    updatePlayIcon();

}


// =====================================
// TOGGLE PLAY / PAUSE
// =====================================

function togglePlay() {

    if (isPlaying) {

        pauseSong();

    } else {

        playSong();

    }

}


// =====================================
// REAL AUDIO PROGRESS
// =====================================

function updateProgress() {

    if (!audioPlayer || !playerProgress) return;

    if (audioPlayer.duration) {

        const progress =
            (audioPlayer.currentTime / audioPlayer.duration) * 100;

        playerProgress.style.width = progress + "%";

    }

}


// =====================================
// AUDIO ENDED
// =====================================

if (audioPlayer) {

    audioPlayer.addEventListener("timeupdate", updateProgress);

    audioPlayer.addEventListener("ended", () => {

        isPlaying = false;

        updatePlayIcon();

        nextSong();

    });

}

// =====================================
// NEXT SONG
// =====================================

function nextSong() {

    if (!trendingSongs.length) return;

    currentSongIndex++;

    if (currentSongIndex >= trendingSongs.length) {
        currentSongIndex = 0;
    }

    loadSong(currentSongIndex);

    playSong();

}


// =====================================
// PREVIOUS SONG
// =====================================

function previousSong() {

    if (!trendingSongs.length) return;

    currentSongIndex--;

    if (currentSongIndex < 0) {
        currentSongIndex = trendingSongs.length - 1;
    }

    loadSong(currentSongIndex);

    playSong();

}


// =====================================
// PLAYER CONTROLS
// =====================================

if (playIcon) {

    playIcon.addEventListener("click", togglePlay);

}


if (nextBtn) {

    nextBtn.addEventListener("click", nextSong);

}


if (previousBtn) {

    previousBtn.addEventListener("click", previousSong);

}


// =====================================
// TRENDING SONG PLAY BUTTONS
// =====================================

trendingSongs.forEach((song, index) => {

    const playButton =
        song.querySelector(".play-btn");

    if (!playButton) return;


    playButton.addEventListener("click", function (e) {

        e.stopPropagation();

        loadSong(index);

        playSong();

    });

});


// =====================================
// INITIAL PLAYER
// =====================================

loadSong(0);

// =====================================
// ARTIST FOLLOW BUTTONS
// =====================================

const followButtons = document.querySelectorAll(".follow-btn");

followButtons.forEach(button => {

    button.addEventListener("click", function (e) {

        e.stopPropagation();

        if (this.textContent.trim() === "Follow") {

            this.textContent = "Following";
            this.classList.add("following");

        } else {

            this.textContent = "Follow";
            this.classList.remove("following");

        }

    });

});


// =====================================
// ARTIST PLAY BUTTONS
// =====================================

const artistPlayButtons = document.querySelectorAll(".artist-play");

artistPlayButtons.forEach(button => {

    button.addEventListener("click", function (e) {

        e.stopPropagation();

        const artistCard = this.closest(".artist-card");

        if (!artistCard) return;

        const artistName =
            artistCard.querySelector("h5")?.textContent.trim();

        if (!artistName) return;


        // Find matching song from trending songs

        const songIndex = trendingSongs.findIndex(song => {

            const songArtist =
                (song.dataset.artist || "").trim().toLowerCase();

            return songArtist === artistName.toLowerCase();

        });


        // If matching song exists

        if (songIndex !== -1) {

            loadSong(songIndex);

            playSong();

        }

    });

});

// =====================================
// PLAYLIST API SEARCH
// =====================================

async function playPlaylist(playlistName) {

    let searchTerm = "music";

    if (playlistName.includes("chill")) {
        searchTerm = "chill music";
    }
    else if (playlistName.includes("workout")) {
        searchTerm = "workout music";
    }
    else if (playlistName.includes("road")) {
        searchTerm = "road trip music";
    }
    else if (playlistName.includes("night")) {
        searchTerm = "late night music";
    }

    try {

        const response = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(searchTerm)}&entity=song&limit=6`
        );

        if (!response.ok) {
            throw new Error("Playlist API request failed");
        }

        const data = await response.json();

        if (!data.results.length) {
            console.warn("No playlist songs found.");
            return;
        }

        // Use first API result
        const song = data.results[0];

        const previewUrl = song.previewUrl;

        if (!previewUrl) {
            console.warn("No audio preview available.");
            return;
        }

        // Update player
        if (playerImage) {
            playerImage.src =
                song.artworkUrl100 || "assets/images/album.jpg";
        }

        if (playerTitle) {
            playerTitle.textContent =
                song.trackName || "Unknown Song";
        }

        if (playerArtist) {
            playerArtist.textContent =
                song.artistName || "Unknown Artist";
        }

        // Play API preview directly
        audioPlayer.src = previewUrl;

        audioPlayer.play()
            .then(() => {

                isPlaying = true;
                updatePlayIcon();

            })
            .catch(error => {

                console.error(
                    "Playlist audio playback failed:",
                    error
                );

            });

    } catch (error) {

        console.error(
            "Playlist API Error:",
            error
        );

    }

}


// =====================================
// PLAYLIST PLAY BUTTONS
// =====================================

const playlistPlayButtons =
    document.querySelectorAll(".playlist-card .play-btn");

playlistPlayButtons.forEach(button => {

    button.addEventListener("click", function (e) {

        e.stopPropagation();

        const playlistCard =
            this.closest(".playlist-card");

        if (!playlistCard) return;

        const playlistTitle =
            playlistCard.querySelector("h5")?.textContent
                .trim()
                .toLowerCase();

        if (!playlistTitle) return;

        playPlaylist(playlistTitle);

    });

});

// =====================================
// THEME TOGGLE
// =====================================

const themeButton = document.querySelector(".icon-btn");
const themeIcon = themeButton?.querySelector("i");

if (themeButton && themeIcon) {

    themeButton.addEventListener("click", () => {

        document.body.classList.toggle("light-theme");

        const isLight =
            document.body.classList.contains("light-theme");

        if (isLight) {

            themeIcon.classList.remove("bi-moon-stars");
            themeIcon.classList.add("bi-sun");

        } else {

            themeIcon.classList.remove("bi-sun");
            themeIcon.classList.add("bi-moon-stars");

        }

    });

}

// =====================================
// NEWSLETTER FORM
// =====================================

const newsletterForm =
    document.querySelector(".newsletter");

const newsletterInput =
    newsletterForm?.querySelector("input[type='email']");

if (newsletterForm && newsletterInput) {

    newsletterForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const email = newsletterInput.value.trim();


        // Empty email

        if (email === "") {

            newsletterInput.classList.add("input-error");
            newsletterInput.placeholder = "Please enter your email";

            return;
        }


        // Invalid email

        if (!newsletterInput.checkValidity()) {

            newsletterInput.classList.add("input-error");
            newsletterInput.value = "";
            newsletterInput.placeholder = "Enter a valid email";

            return;
        }


        // Valid email

        newsletterInput.classList.remove("input-error");

        newsletterInput.value = "";
        newsletterInput.placeholder = "Subscribed successfully!";

    });

}

// =====================================
// ITUNES MUSIC API
// =====================================

async function loadMusicAPI() {

    const songSearches = [
        "Taylor Swift",
        "Billie Eilish",
        "Imagine Dragons",
        "Drake",
        "The Weeknd",
        "Coldplay"
    ];

    try {

        const requests = songSearches.map(artist =>
            fetch(
                `https://itunes.apple.com/search?term=${encodeURIComponent(artist)}&entity=song&limit=1`
            ).then(response => {

                if (!response.ok) {
                    throw new Error("API request failed");
                }

                return response.json();

            })
        );


        const results = await Promise.all(requests);


        apiSongs = results
            .map(result => result.results[0])
            .filter(song => song && song.previewUrl);


        console.log("API Songs Loaded:", apiSongs);


        updateSongCards();


    } catch (error) {

        console.error("Music API Error:", error);

    }
}


// =====================================
// UPDATE EXISTING SONG CARDS
// =====================================

function updateSongCards() {

    if (!apiSongs.length) return;

    songItems.forEach((song, index) => {

        const apiSong = apiSongs[index];

        if (!apiSong) return;


        // API data

        const title =
            apiSong.trackName || "Unknown Song";

        const artist =
            apiSong.artistName || "Unknown Artist";

        const image =
            apiSong.artworkUrl100 ||
            apiSong.artworkUrl60 ||
            "assets/images/song-1.jpg";

        const genres = [
            "Pop",
            "Chill",
            "Rock",
            "Hip Hop",
            "Pop",
            "Chill"
        ];

        const genre = genres[index];


        // Update data attributes

        song.dataset.title = title;
        song.dataset.artist = artist;
        song.dataset.image = image;
        song.dataset.genre = genre;
        song.dataset.preview = apiSong.previewUrl || "";


        // Update image

        const imageElement =
            song.querySelector(".song-image img");

        if (imageElement) {

            imageElement.src = image;
            imageElement.alt = title;

        }


        // Update title

        const titleElement =
            song.querySelector(".song-info h5");

        if (titleElement) {

            titleElement.textContent = title;

        }


        // Update artist

        const artistElement =
            song.querySelector(".song-info p");

        if (artistElement) {

            artistElement.textContent = artist;

        }


        // Update genre

        const genreElement =
            song.querySelector(".song-footer .genre");

        if (genreElement) {

            genreElement.textContent = genre;

        }

    });

}



// =====================================
// LOAD MUSIC
// =====================================

loadMusicAPI();