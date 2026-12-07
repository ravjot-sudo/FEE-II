import { useState, useEffect, useRef } from "react";

const API_KEY = "887059793ff3a9e24b721374f53505d1";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const RELEASE_OPTIONS = [
  { id: "all", label: "All Movies" },
  { id: "released", label: "Released" },
  { id: "upcoming", label: "Upcoming" },
];

function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTomorrowISO() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const day = String(tomorrow.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatReleaseDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return "TBA";
  const cleanDate = dateStr.split("T")[0];
  const parts = cleanDate.split("-");
  if (parts.length !== 3) return cleanDate;

  const [year, month, day] = parts;
  const monthName = MONTHS[parseInt(month, 10) - 1];
  if (!monthName) return cleanDate;

  return `${parseInt(day, 10)} ${monthName} ${year}`;
}

async function fetchIndianReleaseDate(movieId, fallbackDate) {
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/${movieId}/release_dates?api_key=${API_KEY}`
    );
    if (!res.ok) return fallbackDate;
    const data = await res.json();

    const indiaEntry = data.results?.find((item) => item.iso_3166_1 === "IN");
    if (indiaEntry && indiaEntry.release_dates?.length > 0) {
      const theatrical = indiaEntry.release_dates.find((r) => r.type === 3);
      return theatrical
        ? theatrical.release_date
        : indiaEntry.release_dates[0].release_date;
    }
    return fallbackDate;
  } catch {
    return fallbackDate;
  }
}

export default function App() {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [showGenres, setShowGenres] = useState(false);

  const [releaseStatus, setReleaseStatus] = useState("all");
  const [showReleaseMenu, setShowReleaseMenu] = useState(false);

  const [minRating, setMinRating] = useState(0);

  // Instant input value + debounced search value (400ms)
  const [title, setTitle] = useState("");
  const [debouncedTitle, setDebouncedTitle] = useState("");

  // Pagination & infinite scroll state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const loaderRef = useRef(null);

  // 1. Debounce the search input by 400ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTitle(title);
    }, 400);

    return () => clearTimeout(timer);
  }, [title]);

  // 2. Reset page back to 1 whenever any filter or debounced search term changes
  useEffect(() => {
    setPage(1);
  }, [debouncedTitle, selectedGenre, releaseStatus, minRating]);

  // 3. Fetch official TMDB movie genres once on load
  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}&language=en-US`)
      .then((res) => (res.ok ? res.json() : { genres: [] }))
      .then((data) => setGenres(data.genres || []))
      .catch(() => setGenres([]));
  }, []);

  // 4. Fetch movies for current page & filters
  useEffect(() => {
    let isCancelled = false;

    const loadMovies = async () => {
      const today = getTodayISO();
      const tomorrow = getTomorrowISO();

      let endpoint = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}&region=IN&page=${page}`;

      if (debouncedTitle.trim()) {
        endpoint = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(
          debouncedTitle.trim()
        )}&region=IN&page=${page}`;
      } else if (selectedGenre || releaseStatus !== "all" || minRating > 0) {
        const params = new URLSearchParams({
          api_key: API_KEY,
          region: "IN",
          sort_by: "popularity.desc",
          page: String(page),
        });

        if (selectedGenre) {
          params.append("with_genres", String(selectedGenre));
        }
        if (releaseStatus === "released") {
          params.append("release_date.lte", today);
        } else if (releaseStatus === "upcoming") {
          params.append("release_date.gte", tomorrow);
        }
        if (minRating > 0) {
          params.append("vote_average.gte", String(minRating));
          params.append("vote_count.gte", "20");
        }

        endpoint = `https://api.themoviedb.org/3/discover/movie?${params.toString()}`;
      }

      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);

      try {
        const res = await fetch(endpoint);
        if (!res.ok) {
          throw new Error(
            res.status === 401
              ? "Invalid TMDB API Key."
              : "Failed to fetch movies from TMDB"
          );
        }

        const data = await res.json();
        let rawMovies = data.results || [];

        if (debouncedTitle.trim() && selectedGenre) {
          rawMovies = rawMovies.filter(
            (m) => Array.isArray(m.genre_ids) && m.genre_ids.includes(selectedGenre)
          );
        }

        if (minRating > 0) {
          rawMovies = rawMovies.filter(
            (m) => typeof m.vote_average === "number" && m.vote_average >= minRating
          );
        }

        const moviesWithIndiaDates = await Promise.all(
          rawMovies.map(async (movie) => {
            const indiaDate = await fetchIndianReleaseDate(
              movie.id,
              movie.release_date
            );
            return {
              ...movie,
              india_release_date: indiaDate,
            };
          })
        );

        const filteredByStatus = moviesWithIndiaDates.filter((movie) => {
          if (releaseStatus === "all") return true;
          const cleanDate = movie.india_release_date
            ? movie.india_release_date.split("T")[0]
            : "";

          if (releaseStatus === "released") {
            return cleanDate !== "" && cleanDate <= today;
          }
          if (releaseStatus === "upcoming") {
            return cleanDate === "" || cleanDate > today;
          }
          return true;
        });

        if (!isCancelled) {
          setTotalPages(data.total_pages || 1);
          setMovies((prev) => {
            if (page === 1) return filteredByStatus;
            const existingIds = new Set(prev.map((m) => m.id));
            const uniqueNext = filteredByStatus.filter(
              (m) => !existingIds.has(m.id)
            );
            return [...prev, ...uniqueNext];
          });
          setLoading(false);
          setLoadingMore(false);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message);
          setLoading(false);
          setLoadingMore(false);
        }
      }
    };

    loadMovies();

    return () => {
      isCancelled = true;
    };
  }, [debouncedTitle, selectedGenre, releaseStatus, minRating, page]);

  // 5. IntersectionObserver for Infinite Scroll
  useEffect(() => {
    const target = loaderRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (
          first.isIntersecting &&
          !loading &&
          !loadingMore &&
          page < totalPages
        ) {
          setPage((prev) => prev + 1);
        }
      },
      { rootMargin: "250px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loading, loadingMore, page, totalPages]);

  const activeGenreObj = genres.find((g) => g.id === selectedGenre);
  const activeReleaseObj = RELEASE_OPTIONS.find((r) => r.id === releaseStatus);

  return (
    <div className="bgr hf p3">
      {/* Header Row */}
      <div
        className="fx jsb fwrap mb2"
        style={{ alignItems: "flex-start", gap: "1rem" }}
      >
        {/* Left Side: Title + Genre & Release Filter Icons Directly Below */}
        <div className="fy" style={{ gap: "0.55rem" }}>
          <h1
            className="fsl"
            style={{
              color: "#f4f4f5",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            Movie Explorer
          </h1>

          <div
            className="fx fwrap"
            style={{ alignItems: "center", gap: "0.5rem" }}
          >
            {/* 1. Genre Filter Icon Button */}
            <button
              type="button"
              onClick={() => {
                setShowGenres((prev) => !prev);
                setShowReleaseMenu(false);
              }}
              className={`genre-icon-btn ${
                showGenres || selectedGenre ? "active" : ""
              }`}
              title="Filter by genre"
              aria-label="Filter movies by genre"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <span>
                {activeGenreObj ? activeGenreObj.name : "Filter Genre"}
              </span>
            </button>

            {selectedGenre && (
              <button
                type="button"
                onClick={() => setSelectedGenre(null)}
                className="genre-clear-btn"
                title="Clear genre filter"
              >
                ×
              </button>
            )}

            {/* 2. Release Status Icon Button (All / Released / Upcoming) */}
            <div className="release-dropdown-wrap">
              <button
                type="button"
                onClick={() => {
                  setShowReleaseMenu((prev) => !prev);
                  setShowGenres(false);
                }}
                className={`genre-icon-btn ${
                  showReleaseMenu || releaseStatus !== "all" ? "active" : ""
                }`}
                title="Filter by release status"
                aria-label="Filter by release status"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>
                  {activeReleaseObj ? activeReleaseObj.label : "All Movies"}
                </span>
              </button>

              {showReleaseMenu && (
                <div className="release-dropdown-menu">
                  {RELEASE_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setReleaseStatus(option.id);
                        setShowReleaseMenu(false);
                      }}
                      className={`release-dropdown-item ${
                        releaseStatus === option.id ? "selected" : ""
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Search Bar + Star Rating Slider Below It */}
        <div className="right-controls">
          <input
            type="text"
            placeholder="Search movies..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="search-bar"
          />

          <div className="rating-slider-box">
            <div className="rating-slider-header">
              <span className="rating-slider-label">Min Rating</span>
              <span className="rating-slider-value">
                ★ {minRating > 0 ? `${minRating.toFixed(1)}+` : "Any"}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="9.5"
              step="0.5"
              value={minRating}
              onChange={(e) => setMinRating(parseFloat(e.target.value))}
              className="rating-range-input"
              aria-label="Filter movies by minimum star rating"
            />
          </div>
        </div>
      </div>

      {/* Collapsible Genre Pills Bar */}
      {showGenres && genres.length > 0 && (
        <div className="genre-bar mb3">
          <button
            type="button"
            onClick={() => {
              setSelectedGenre(null);
              setShowGenres(false);
            }}
            className={`genre-pill ${selectedGenre === null ? "selected" : ""}`}
          >
            All Genres
          </button>

          {genres.map((genre) => (
            <button
              key={genre.id}
              type="button"
              onClick={() => {
                setSelectedGenre((prev) =>
                  prev === genre.id ? null : genre.id
                );
                setShowGenres(false);
              }}
              className={`genre-pill ${
                selectedGenre === genre.id ? "selected" : ""
              }`}
            >
              {genre.name}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <p className="fsm" style={{ color: "#9ca3af" }}>
          Loading movies...
        </p>
      )}
      {error && <p className="fsm bg31 p1 br1">{error}</p>}

      {!loading && !error && movies.length === 0 && (
        <p className="fsm" style={{ color: "#9ca3af", marginTop: "1rem" }}>
          No movies found for this filter.
        </p>
      )}

      {!loading && !error && movies.length > 0 && (
        <>
          <div className="movie-grid">
            {movies.map((movie) => (
              <div key={movie.id} className="movie-card">
                <div className="poster-wrap">
                  {movie.poster_path ? (
                    <img
                      src={`${IMAGE_BASE_URL}${movie.poster_path}`}
                      alt={movie.title}
                      className="poster-img"
                    />
                  ) : (
                    <div
                      className="fxc h100"
                      style={{ color: "#6b7280", fontSize: "0.85rem" }}
                    >
                      No Poster
                    </div>
                  )}
                  {movie.vote_average > 0 && (
                    <span className="rating-badge">
                      ★ {movie.vote_average.toFixed(1)}
                    </span>
                  )}
                </div>

                <div className="movie-info">
                  <h3 className="movie-title">{movie.title}</h3>
                  <p className="movie-meta">
                    {formatReleaseDate(movie.india_release_date)}
                  </p>
                  {movie.overview && (
                    <p className="movie-overview">{movie.overview}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Infinite Scroll Sentinel */}
          <div
            ref={loaderRef}
            style={{
              height: "48px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#9ca3af",
              fontSize: "0.9rem",
            }}
          >
            {loadingMore && "Loading more movies..."}
          </div>
        </>
      )}
    </div>
  );
}