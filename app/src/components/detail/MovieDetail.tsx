import styles from "./MovieDetails.module.css";
import theme from "../Theme.module.css";
import CommentsSection from "../comments/CommentsSection";
import CastCard from "./CastCard";
import ButtonChost from "../buttons/ButtonGhost";
import ButtonSecondary from "../buttons/ButtonSecondary";
import ButtonPrimary from "../buttons/ButtonPrimary";
import SiilarFilm from "./SimilarFilm";
import useFetch from "../../hooks/useFetch";
import { useParams, Link, useNavigate } from "react-router";
import { Activity, useContext, useEffect, useState } from "react";
import UserContext from "../../contexts/UserContext";
import { errorMessageHandler } from "../../utils/errorUtil";
import type { Movie, Options, ReviewSmall } from "../../types/types";
import { toast } from "react-toastify";
import ReviewSmallCard from "../reviews/ReviewSmallCard";
import usePageTitle from "../../hooks/usePageTitle";
import TrailerModal from "../trailer-modal/TrailerModal";
import ConfirmModal from "../trailer-modal/ConfirmModal";
import Loading from "../loading/Loading";

type RatingBadgeProps = { rating?: string, large?: boolean }

function RatingBadge({ rating, large = false }: RatingBadgeProps) {
    return (
        <span className={`${styles["rating-badge"]} ${large ? " rating-badge--large" : ""}`}>
            ★ {rating}
        </span>
    );
}

const initialState: Movie = {
    id: 0,
    genre: "",
    poster: "",
    rating: "0",
    title: ""
}

export default function MovieDetail() {
    const { isAuthenticated, user, onLogout, isDarkTheme } = useContext(UserContext);
    const navigate = useNavigate();

    const movieId = useParams().movieId;

    usePageTitle("Movie Details")

    const { data: movie, setData, isPending } = useFetch(`/movies/${movieId}`, initialState);
    const genreArray = !movie ? " " : movie?.genre.split(", ");

    const movies: Movie[] = []

    const { data: similarMoviesData, request, BASE_URL } = useFetch(`/movies/similar?where=genre%3D%22${genreArray[0]}%22&where=genre1%3D%22${genreArray[1]}%22&where=movieId%3D%22${movieId}%22`, movies);
    const [hasRated, setHasRated] = useState<boolean>(false);
    const [isFavourite, setIsFavourite] = useState<boolean>(false);
    const [isAddedToWatchlist, setIsAddedToWatchlist] = useState<boolean>(false);
    const [hasWrittenReview, setHasWrittenReview] = useState<boolean>(false);
    const { data: ratesCount } = useFetch(`/rates/count/${movieId}`, "1");
    const { data: reviews } = useFetch<ReviewSmall[]>(`/reviews/for-movie/${movieId}`, []);

    const [showTrailer, setShowTrailer] = useState(false);
    const [showConfirmMovie, setShowConfirmMovie] = useState(false);
    const [showConfirmActor, setShowConfirmActor] = useState(false);
    const [textConfirmation, setTextConfirmation] = useState("");
    const [currentActor, setCurrentActor] = useState({ castId: "", fullName: "" });

    useEffect(() => {
        const controller = new AbortController();

        setTimeout(() => {
            (async () => {
                try {

                    await fetch(`${BASE_URL}/movies/${movieId}/increment-views`, { method: "PATCH", signal: controller.signal });
                } catch (error) {
                    errorMessageHandler(error);
                };
            })();
        }, 4000);

        return () => {
            controller.abort();
        };
    }, [movieId, BASE_URL]);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        };

        const controller = new AbortController();

        (async () => {
            try {
                const options: Options = {
                    method: "GET",
                    headers: {
                        "content-type": "application/json",
                        authorization: user.accessToken
                    },
                    signal: controller.signal
                }

                const ratesResponse = await fetch(`${BASE_URL}/rates/${movieId}`, options);
                const favouritesResponse = await fetch(`${BASE_URL}/movies/favourites/${movieId}`, options);
                const watchlistResponse = await fetch(`${BASE_URL}/movies/watchlist/${movieId}`, options);
                const hasWrittenReviewResponse = await fetch(`${BASE_URL}/reviews/${movieId}/hasWrittenReview`, options)

                const favouriteResult: boolean = await favouritesResponse.json();
                const watchlistResult: boolean = await watchlistResponse.json();
                const rateResult: boolean = await ratesResponse.json();
                const hasWrittenReview: boolean = await hasWrittenReviewResponse.json();

                setHasRated(rateResult);
                setIsFavourite(favouriteResult);
                setIsAddedToWatchlist(watchlistResult);
                setHasWrittenReview(hasWrittenReview);
            } catch (error) {
                errorMessageHandler(error);
            }
        })();

        return () => {
            controller.abort();
        }
    }, [movieId, user.accessToken, BASE_URL, isAuthenticated]);

    if (!movie) {
        return;
    };

    const isOwner = movie.authorId === user.id;
    const isAdmin = user.role === "ADMIN";

    const similarMovies = similarMoviesData ? similarMoviesData : [];

    async function deleteHandler() {

        if (!movie) {
            return;
        };

        setShowConfirmMovie(false);

        try {
            await request(`/movies/${movieId}`, "DELETE", { accessToken: user.accessToken });

            toast.info(`${movie.title} has been deleted!`);
            navigate("/movies/catalog");
        } catch (error) {
            errorMessageHandler(error);
        };
    };

    function prepareRemoveFromCast(castId: string, fullName: string) {
        setCurrentActor({ castId, fullName });
        setTextConfirmation(`Are you sure you want to remove ${fullName} from the cast?`);

        setShowConfirmActor(true);

    };

    async function removeFromCastHandler(castId: string, fullName: string) {

        if (!isOwner) {
            onLogout("/login");
        };

        setShowConfirmActor(false);

        try {
            await request(`/movies/${movieId}/${castId}/unattach`, "GET", { accessToken: user.accessToken });

            const castData = movie?.casts?.filter((x) => x.castId !== castId);

            const movieData = movie

            if (movieData) {
                movieData.casts = castData;
            };

            setData((state) => state ? ({ ...state, casts: castData }) : initialState)
            toast(`${fullName} has beed removed from the cast`);

        } catch (error) {
            errorMessageHandler(error);
        };
    };

    async function rateHandler(userRating: number) {
        try {
            const newMovieData: Movie = await request(`/rates/${movieId}`, "POST", { accessToken: user.accessToken }, { userRating });

            setData(newMovieData);
            setHasRated(true);
            toast(`You have rated ${movie?.title} with ${userRating} stars`);
        } catch (error) {
            errorMessageHandler(error);
        };
    };

    async function addToFavourites() {

        try {
            await request(`/movies/favourites`, "POST", { accessToken: user.accessToken }, { movieId });

            setIsFavourite(true);
        } catch (error) {
            toast.error(errorMessageHandler(error));
        };
    };

    async function addToWatchlist() {

        try {
            await request("/movies/watchlist", "POST", { accessToken: user.accessToken }, { movieId });

            setIsAddedToWatchlist(true);
        } catch (error) {
            toast.error(errorMessageHandler(error));
        };
    };

    return (
        <section className={isDarkTheme ? styles["detail-section"] : theme["detail-section"]}>
            <div className={`${styles["detail-wrapper"]} ${!isDarkTheme ? theme["detail-wrapper"] : ""}`}>

                <Loading isPending={isPending} />

                <Activity mode={showConfirmMovie ? "visible" : "hidden"}>
                    <ConfirmModal text={`Are you sure you want to delete ${movie.title}?`} onCancel={() => setShowConfirmMovie(false)} onConfirm={deleteHandler} />
                </Activity>

                <Activity mode={showConfirmActor ? "visible" : "hidden"}>
                    <ConfirmModal text={textConfirmation} onCancel={() => setShowConfirmActor(false)} onConfirm={() => removeFromCastHandler(currentActor.castId, currentActor.fullName)} />
                </Activity>

                {/* ─── HERO ─── */}
                <div className={styles["detail-hero"]}>
                    <img src={movie.poster} alt={movie.title} className={isDarkTheme ? styles["detail-hero-img"] : theme["detail-hero-img"]} />
                    <div className={isDarkTheme ? styles["detail-hero-overlay-h"] : theme["detail-hero-overlay-h"]} />
                    <div className={isDarkTheme ? styles["detail-hero-overlay-v"] : theme["detail-hero-overlay-v"]} />

                    <div className={styles["detail-hero-content"]}>
                        {/* Poster */}
                        <div className={styles["detail-poster-wrapper"]}>
                            <img src={movie.poster} alt={movie.title} className={styles["detail-poster"]} />
                        </div>

                        {/* Info */}
                        <div className={styles["detail-hero-info"]}>
                            <div className={`${styles["detail-tagline"]} ${!isDarkTheme ? theme["detail-tagline"] : ""}`}>"{movie.tagline}"</div>
                            <h1 className={`${styles["detail-title"]} ${!isDarkTheme ? theme["detail-title"] : ""}`}>{movie.title}</h1>

                            <div className={styles["detail-meta-row"]}>
                                <span className={`${styles["detail-meta-item"]} ${!isDarkTheme ? theme["detail-meta-item"] : ""}`}>{movie.year}</span>
                                <span className={styles["detail-meta-dot"]}>·</span>
                                <span className={`${styles["detail-meta-item"]} ${!isDarkTheme ? theme["detail-meta-item"] : ""}`}>{movie.duration}</span>
                                <span className={styles["detail-meta-dot"]}>·</span>
                                <span className={`${styles["detail-meta-item"]} ${!isDarkTheme ? theme["detail-meta-item"] : ""}`}>{movie.director}</span>
                                <span className={styles["detail-meta-dot"]}>·</span>
                                <RatingBadge rating={movie.rating} />
                            </div>

                            <div className={styles["detail-genre-tags"]}>
                                {movie.genre.split(", ").map((g) => (
                                    <span key={g} className={`${styles["detail-genre-tag"]} ${!isDarkTheme ? theme["detail-genre-tag"] : ""}`}>{g}</span>
                                ))}
                            </div>

                            <div className={styles["detail-hero-actions"]}>
                                <Activity mode={movie.trailerUrl ? "visible" : "hidden"}>
                                    <ButtonPrimary text="▶ Watch Trailer" addStyle="btn-170" clickHandler={() => setShowTrailer(true)} />
                                    {showTrailer && movie.trailerUrl ? <TrailerModal trailerUrl={movie.trailerUrl} onClose={() => setShowTrailer(false)} /> : ""}
                                    {/* <Link to={movie.trailerUrl ? movie.trailerUrl : ""} target="_blank">
                                    <ButtonPrimary text="▶ Watch Trailer" addStyle="btn-170" />
                                </Link> */}
                                </Activity>
                                <Activity mode={isAuthenticated ? "visible" : "hidden"}>
                                    {isAddedToWatchlist ? <span className={isDarkTheme ? styles["watchlist"] : theme["watchlist"]}>✓ In Your Watchlist</span> : <ButtonSecondary text="+ Add to Watchlist" addStyle="btn-170" clickHandler={addToWatchlist} />}
                                    {isFavourite ? <span className={isDarkTheme ? styles["is-favourite"] : theme["is-favourite"]}>Favourite Movie ♥</span> : <ButtonChost text="♥ Favourite" addStyle="btn-170" clickHandler={addToFavourites} />}
                                </Activity>
                            </div>
                            <Activity mode={isAuthenticated && (isOwner || isAdmin) ? "visible" : "hidden"}>
                                <div className={`${styles["detail-hero-actions"]} ${styles["detail-hero-edit-delete"]}`}>
                                    <Link to={`/movies/${movie.id}/edit`}>
                                        <ButtonSecondary text="Edit" addStyle="btn-gray" />
                                    </Link>
                                    <ButtonSecondary clickHandler={() => setShowConfirmMovie(true)} text="Delete" addStyle="btn-red" />
                                    <Link to={`/movies/${movie.id}/attach`}>
                                        <ButtonSecondary text="Add cast" addStyle="btn-170" />
                                    </Link>
                                </div>
                            </Activity>
                        </div>
                    </div>
                </div>
                {/* ─── BODY ─── */}
                <div className={styles["detail-body"]}>

                    {/* LEFT COLUMN */}
                    <main className={styles["detail-main"]}>

                        {/* Synopsis */}
                        <section className={styles["synopsis-section"]}>
                            <div className={`${styles["section-label"]} ${isDarkTheme ? "" : theme["section-label"]}`}>Overview</div>
                            <h2 className={`${styles["synopsis-heading"]} ${isDarkTheme ? "" : theme["synopsis-heading"]}`}>Synopsis</h2>
                            <p className={`${styles["synopsis-text"]} ${isDarkTheme ? "" : theme["synopsis-text"]}`}>{movie.synopsis}</p>
                        </section>

                        <hr className={styles["section-divider"]} />

                        {/* Scores */}
                        <section className={styles["scores-section"]}>
                            <div className={`${styles["section-label"]} ${isDarkTheme ? "" : theme["section-label"]}`}>Ratings</div>
                            <div className={styles["scores-container"]}>
                                <div className={`${styles["score-card"]} ${isDarkTheme ? "" : theme["score-card"]}`}>
                                    <div className={styles["score-card-label"]}>MM Score</div>
                                    <div className={`${styles["score-card-value"]} ${isDarkTheme ? styles["score-card-value--gold"] : theme["score-card-value--gold"]}`}>{movie.rating}</div>
                                    <div className={styles["score-card-sub"]}>stars</div>
                                </div>
                                <div className={`${styles["score-card"]} ${isDarkTheme ? "" : theme["score-card"]}`}>
                                    <div className={styles["score-card-label"]}>From</div>
                                    <div className={`${styles["score-card-value"]} ${isDarkTheme ? "" : theme["score-card-value"]}`}>{ratesCount}</div>
                                    <div className={styles["score-card-sub"]}>Users</div>
                                </div>
                                <div className={`${styles["score-card"]} ${isDarkTheme ? "" : theme["score-card"]}`}>
                                    <div className={styles["score-card-label"]}>Views</div>
                                    <div className={`${styles["score-card-value"]} ${isDarkTheme ? "" : theme["score-card-value"]}`}>{movie.reviewsCount}</div>
                                    <div className={styles["score-card-sub"]}>Counter</div>
                                </div>
                            </div>
                        </section>

                        <hr className={styles["section-divider"]} />

                        {/* Cast */}
                        <section className={styles["cast-section"]}>
                            <div className={`${styles["section-label"]} ${isDarkTheme ? "" : theme["section-label"]}`}>People</div>
                            <h2 className={`${isDarkTheme ? styles["synopsis-heading"] : theme["synopsis-heading"]}`}>Cast</h2>
                            <div className={styles["cast-grid"]}>
                                {movie.casts?.map((person) => (
                                    <CastCard key={person.castId} person={person} owner={isOwner} onRemoveCast={prepareRemoveFromCast} />
                                ))}
                            </div>
                        </section>
                        <Activity mode={movie.casts && movie.casts.length > 0 ? "hidden" : "visible"}>
                            <h2 className={`${styles["no-cats"]} ${isDarkTheme ? "" : theme["no-cats"]}`}>Nothing here yet.
                                <Activity mode={isOwner ? "visible" : "hidden"}>
                                    <p>
                                        <Link to={`/movies/${movieId}/attach`} className={styles["section-link"]}>Click to attach the first.</Link>
                                    </p>
                                </Activity>
                            </h2>
                        </Activity>

                        <hr className={styles["section-divider"]} />

                        {/* REVIEWS */}
                        <div className={`${styles["section-label"]} ${isDarkTheme ? "" : theme["section-label"]}`}>Reviews</div>
                        <section className={styles["small-review-section"]}>
                            {reviews?.map((x) => <ReviewSmallCard
                                key={x.id}
                                id={x.id}
                                user={x.user}
                                review={x.review}
                                createdAt={x.createdAt} />)}
                        </section>

                        <Activity mode={reviews ? reviews.length > 0 ? "hidden" : "visible" : "hidden"}>
                            <h2 className={`${styles["nothing-yet"]} ${isDarkTheme ? "" : theme["no-cats"]}`}>No reviews about this movie yet
                                <p>
                                    <Link to={`/reviews/${movie.id}/create`} className={`${styles["section-link"]} ${!isDarkTheme ? theme["section-link"] : ""}`}>Click to write the first one.</Link>
                                </p>
                            </h2>
                        </Activity>
                    </main>

                    {/* RIGHT SIDEBAR */}
                    <aside className={styles["detail-sidebar"]}>

                        {/* Film details */}
                        <div className={isDarkTheme ? styles["sidebar-card"] : theme["sidebar-card"]}>
                            <div className={styles["sidebar-card-title"]}>Film details</div>
                            <div className={styles["sidebar-info-list"]}>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Director</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{movie.director}</span>
                                </div>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Written by</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{movie.writtenBy}</span>
                                </div>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Studio</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{movie.studio}</span>
                                </div>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Release Date</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{`${movie.releaseDate}, ${movie.year}`}</span>
                                </div>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Runtime</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{movie.duration}</span>
                                </div>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Language</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{movie.language}</span>
                                </div>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Country</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{movie.country}</span>
                                </div>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Budget</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{movie.budget}</span>
                                </div>
                                <div className={styles["sidebar-info-item"]}>
                                    <span className={styles["sidebar-info-label"]}>Box Office</span>
                                    <span className={isDarkTheme ? styles["sidebar-info-value"] : theme["sidebar-info-value"]}>{movie.boxOffice}</span>
                                </div>
                            </div>
                        </div>

                        {/* Genres */}
                        <div className={isDarkTheme ? styles["sidebar-card"] : theme["sidebar-card"]}>
                            <div className={styles["sidebar-card-title"]}>Genres</div>
                            <div className={styles["sidebar-tags"]}>
                                {movie.genre.split(", ").map((g) => (
                                    <button key={g} className={isDarkTheme ? styles["sidebar-tag"] : theme["sidebar-tag"]}>{g}</button>
                                ))}
                            </div>
                        </div>

                        {/* Write your own review CTA */}
                        <Activity mode={hasWrittenReview ? "hidden" : "visible"}>
                            <div className={isDarkTheme ? styles.writeReviewCta : theme.writeReviewCta}>
                                <div className={isDarkTheme ? styles.writeReviewCtaText : theme.writeReviewCtaText}>
                                    Have you seen <strong>{movie.title}</strong>? Share your own take.
                                </div>
                                <Link to={`/reviews/${movie.id}/create`}>
                                    <button className={styles.btnSecondary}>
                                        ✍ Write a review
                                    </button>
                                </Link>
                            </div>
                        </Activity>

                        {/* Similar films */}
                        <div className={isDarkTheme ? styles["sidebar-card"] : theme["sidebar-card"]}>
                            <div className={styles["sidebar-card-title"]}>Similar Films</div>
                            <div className={styles["similar-list"]}>
                                {similarMovies.map((film) => (
                                    <SiilarFilm key={film.id} film={film} />
                                ))}
                            </div>
                            <Activity mode={similarMovies.length > 0 ? "hidden" : "visible"}>
                                <span className={styles["detail-meta-item"]}>Not found any</span>
                            </Activity>
                        </div>

                    </aside>
                    {/* COMMENTS AND RATE SECTION */}
                    <CommentsSection owner={isOwner} onRate={rateHandler} hasRated={hasRated} />
                </div>
            </div>
        </section>
    );
}