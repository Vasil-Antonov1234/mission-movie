import { useContext, useState } from "react";
import type { Featured, Rating } from "../../types/types";
import ButtonPrimary from "../buttons/ButtonPrimary";
import ButtonSecondary from "../buttons/ButtonSecondary";
import styles from "./Hero.module.css";
import { Link } from "react-router";
import TrailerModal from "../trailer-modal/TrailerModal";
import UserContext from "../../contexts/UserContext";
import theme from "../Theme.module.css";

function RatingBadge({ rating }: Rating) {
    return <span className={styles["rating-badge"]}>★ {rating}</span>;
}

type HeroProps = { movie: Featured, position: number }

export default function Hero(movie: HeroProps) {
    const [showTrailer, setShowTrailer] = useState(false);
    const { isDarkTheme } = useContext(UserContext);

    return (
        <div className={styles["hero"]}>
            <img src={movie.movie.poster} alt={movie.movie.title} className={styles["hero-backdrop"]} />
            <div className={isDarkTheme ? styles["hero-overlay-h"] : theme["hero-overlay-h"]} />
            <div className={isDarkTheme ? styles["hero-overlay-v"] : theme["hero-overlay-v"]} />
            <div className={styles["hero-content"]}>
                <div className={isDarkTheme ? styles["section-label"] : theme["section-label"]}>✦ Featured film ✦ #{movie.position + 1}</div>
                <h1 className={isDarkTheme ? styles["hero-title"] : theme["hero-title"]}>{movie.movie.title}</h1>
                <div className={isDarkTheme ? styles["hero-meta"] : theme["hero-meta"]}>
                    <span>{movie.movie.year}</span>
                    <span className={isDarkTheme ? styles["hero-meta-dot"] : theme["hero-meta-dot"]}>·</span>
                    <span>{movie.movie.duration}</span>
                    <span className={isDarkTheme ? styles["hero-meta-dot"] : theme["hero-meta-dot"]}>·</span>
                    <span>{movie.movie.genre}</span>
                    <span className={isDarkTheme ? styles["hero-meta-dot"] : theme["hero-meta-dot"]}>·</span>
                    <RatingBadge rating={movie.movie.rating} />
                </div>
                <p className={styles["hero-description"]}>{movie.movie.description}</p>
                <div className={styles["hero-actions"]}>
                    <ButtonPrimary text="▶ Watch Trailer" clickHandler={() => setShowTrailer(true)} />
                    <Link to={`/movies/${movie.movie.id}/details`}>
                        <ButtonSecondary text="Read More"/>
                    </Link>
                </div>
            </div>
            {showTrailer && movie.movie.trailerUrl ? <TrailerModal trailerUrl={movie.movie.trailerUrl} onClose={() => setShowTrailer(false)} /> : ""}
        </div>
    );
}