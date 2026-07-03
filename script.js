const API_KEY = 'ee9331af7f051e1ae28ba62f95c73a0e'; // <-- Paste your TMDB API Key here
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// DOM Elements
const movieGrid = document.getElementById('movieGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const modal = document.getElementById('videoModal');
const closeModalBtn = document.getElementById('closeModal');
const videoContainer = document.getElementById('videoContainer');
const modalMovieTitle = document.getElementById('modalMovieTitle');
const downloadBtn = document.getElementById('downloadBtn');

// Initialize the app
function init() {
    // Fetch popular movies by default
    getMovies(BASE_URL + '/discover/movie?sort_by=popularity.desc&api_key=' + API_KEY);
    setupEventListeners();
}

// Fetch movies from API
async function getMovies(url) {
    if (API_KEY === 'YOUR_TMDB_API_KEY_HERE') {
        movieGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #ef4444; font-size: 1.2rem; font-weight: bold;">API Key Required! <br><br>Please create a free TMDB account, get your API Key, and paste it at the top of script.js to load movies.</p>';
        return;
    }

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.results && data.results.length > 0) {
            renderMovies(data.results);
        } else {
            movieGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No movies found matching your search.</p>';
        }
    } catch (error) {
        console.error("Error fetching movies:", error);
    }
}

// Render movie cards to the grid
function renderMovies(movies) {
    movieGrid.innerHTML = '';

    movies.forEach(movie => {
        const { title, poster_path, release_date, id } = movie;
        const year = release_date ? release_date.split('-')[0] : 'Unknown';
        const posterSrc = poster_path ? IMG_URL + poster_path : 'https://via.placeholder.com/200x300?text=No+Poster';

        const card = document.createElement('div');
        card.className = 'movie-card';
        card.onclick = () => openModal(movie);

        card.innerHTML = `
            <img class="movie-poster" src="${posterSrc}" alt="${title}">
            <div class="play-overlay">
                <div class="play-icon"></div>
            </div>
            <div class="movie-info">
                <h3 class="movie-title" title="${title}">${title}</h3>
                <p class="movie-year">${year}</p>
            </div>
        `;
        movieGrid.appendChild(card);
    });
}

// Handle Search
function handleSearch() {
    const searchTerm = searchInput.value.trim();
    if (searchTerm) {
        getMovies(BASE_URL + '/search/movie?api_key=' + API_KEY + '&query=' + searchTerm);
    } else {
        getMovies(BASE_URL + '/discover/movie?sort_by=popularity.desc&api_key=' + API_KEY);
    }
}

// Open Video Modal & Load Trailer
async function openModal(movie) {
    modalMovieTitle.textContent = movie.title;

    // Fetch trailer for the movie
    try {
        const res = await fetch(`${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}`);
        const data = await res.json();

        // Try to find a YouTube trailer
        const trailer = data.results.find(vid => vid.site === 'YouTube' && vid.type === 'Trailer');

        if (trailer) {
            videoContainer.innerHTML = `<iframe width="100%" height="100%" src="https://www.youtube.com/embed/${trailer.key}?autoplay=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        } else {
            videoContainer.innerHTML = '<div style="display:flex; justify-content:center; align-items:center; height:100%; color: white; background-color: #000;">No trailer available.</div>';
        }
    } catch (error) {
        videoContainer.innerHTML = '<div style="display:flex; justify-content:center; align-items:center; height:100%; color: white; background-color: #000;">Error loading trailer.</div>';
    }

    // Setup Download Alert
    downloadBtn.onclick = (e) => {
        e.preventDefault();
        alert("Notice: TMDB only provides metadata and trailers.\n\nTo actually download or stream the full movie, you would need to connect this frontend to a real backend media server (like Plex, Jellyfin, or your own video server) hosting your owned movie files.");
    };

    modal.classList.remove('hidden');
}

// Close Video Modal
function closeModal() {
    modal.classList.add('hidden');
    // Clear iframe to stop video playback in the background
    videoContainer.innerHTML = '';
}

// Set up event listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);

    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    closeModalBtn.addEventListener('click', closeModal);

    // Close modal when clicking outside the content
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
