import { Link } from "react-router";
import type { Movie } from "../../types/types";
import styles from "./SimilrFilm.module.css";
import { useContext } from "react";
import UserContext from "../../contexts/UserContext";
import theme from "../Theme.module.css";

type RatingBadgeProps = { rating?: string, large?: boolean }

function RatingBadge({ rating, large = false }: RatingBadgeProps) {
    const { isDarkTheme } = useContext(UserContext);

    return (
        <span className={`${isDarkTheme ? styles["rating-badge"] : theme["rating-badge"]} ${large ? "rating-badge--large" : ""}`}>
            ★ {rating}
        </span>
    );
}

type SimilarFilmProps = { film: Movie };

export default function SiilarFilm({ film }: SimilarFilmProps) {
    const { isDarkTheme } = useContext(UserContext);

    return (
        <Link className={styles["link"]} to={`/movies/${film.id}/details`}>
            <div className={isDarkTheme ? styles["similar-item"] : theme["similar-item"]}>
                <img src={film.poster} alt={film.title} className={styles["similar-item-img"]} />
                <div className={styles["similar-item-info"]}>
                    <div className={isDarkTheme ? styles["similar-item-title"] : theme["similar-item-title"]}>{film.title}</div>
                    <div className={styles["similar-item-year"]}>{film.year}</div>
                    <RatingBadge rating={film.rating} />
                </div>
            </div>
        </Link>
    );
}