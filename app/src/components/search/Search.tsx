import { Activity, useContext } from "react";
import useFetch from "../../hooks/useFetch";
import type { Actor, Movie, User } from "../../types/types";
import MovieCard from "../trending/MovieCard";
import styles from "./Search.module.css";
import theme from "../Theme.module.css";
import { Link, useLocation } from "react-router"
import CastCardSmall from "../cast/CastCardSmall";
import usePageTitle from "../../hooks/usePageTitle";
import UserContext from "../../contexts/UserContext";

type Search = {
    searchQuery: string
}

type Director = {
    id: string,
    director: string,
    title: string
};

export default function Search() {

    const searchQuery: Search = useLocation().state;

    const { data: movies } = useFetch<Movie[]>(`/search/movies?search=search%3D%22${searchQuery.searchQuery}%22`, []);
    const { data: actors } = useFetch<Actor[]>(`/search/actors?search=search%3D%22${searchQuery.searchQuery}%22`, []);
    const { data: directors } = useFetch<Director[]>(`/search/directors?search=search%3D%22${searchQuery.searchQuery}%22`, []);
    const { data: users } = useFetch<User[]>(`/search/users?search=search%3D%22${searchQuery.searchQuery}%22`, []);
    const { isDarkTheme } = useContext(UserContext);
    usePageTitle("Search")

    return (
        <section className={`${styles["trending-section"]} ${!isDarkTheme ? theme["white-theme"] : ""}`}>
            <div>
                <h1 className={`${styles["section-heading-title"]} ${!isDarkTheme ? theme["text"] : ""}`}>Results for <span className={isDarkTheme ? styles["search-key"] : theme["search-key"]}>"{searchQuery.searchQuery}"</span></h1>
            </div>

            {/* Movies */}
            <section className={styles["trending-wrapper"]}>
                <div className={`${styles["section-label"]} ${!isDarkTheme ? theme["section-label"] : ""}`}>Movies</div>
                <div className={styles["trending-container"]}>
                    {movies?.map((movie) => (
                        <MovieCard
                            key={movie.id}
                            id={movie.id}
                            title={movie.title}
                            year={movie.year}
                            rating={movie.rating}
                            genre={movie.genre}
                            poster={movie.poster}
                            position={movies.indexOf(movie) + 1}
                        />
                    ))}
                </div>
                <Activity mode={movies && movies.length ? "hidden" : "visible"}>
                    <section className={styles["trending-wrapper"]}>
                        <h2 className={styles["no-movies"]}>Nothing found</h2>
                    </section>
                </Activity>
            </section>

            {/* Actors */}
            <section className={styles["trending-wrapper"]}>
                <div className={`${styles["section-label"]} ${!isDarkTheme ? theme["section-label"] : ""}`}>Actors</div>
                <div className={styles["trending-container"]}>
                    {actors?.map((actor) => (
                        <CastCardSmall
                            key={actor.id}
                            id={String(actor.id)}
                            firstName={actor.firstName}
                            lastName={actor.lastName}
                            imageUrl={actor.imageUrl ? actor.imageUrl : ""}
                        />
                    ))}
                </div>
                <Activity mode={actors && actors.length ? "hidden" : "visible"}>
                    <section className={styles["trending-wrapper"]}>
                        <h2 className={styles["no-movies"]}>Nothing found</h2>
                    </section>
                </Activity>
            </section>

            {/* Directors */}
            <section className={styles["trending-wrapper"]}>
                <div className={`${styles["section-label"]} ${!isDarkTheme ? theme["section-label"] : ""}`}>Directors</div>
                {directors?.map((x) =>
                    <div key={x.id} className={styles["film-titles-container"]}>
                        <span className={`${styles["director-name"]} ${!isDarkTheme ? theme["detail-title"] : ""}`}>{x.director}</span>
                        <span className={styles["director-of-films"]}> director of: </span>
                        <Link to={`/movies/${x.id}/details`} className={styles["film-title"]}>{x.title}</Link>
                    </div>
                )}
                <Activity mode={directors && directors.length ? "hidden" : "visible"}>
                    <section className={styles["trending-wrapper"]}>
                        <h2 className={styles["no-movies"]}>Nothing found</h2>
                    </section>
                </Activity>
            </section>

            {/* Users */}
            <section className={styles["trending-wrapper"]}>
                <div className={`${styles["section-label"]} ${!isDarkTheme ? theme["section-label"] : ""}`}>Users</div>
                {users?.map((x) => <Link
                    to={`/user/${x.id}/public`} 
                    key={x.id} 
                    className={`${styles["director-name"]} ${!isDarkTheme ? theme["detail-title"] : ""} ${isDarkTheme ? styles["user-name"] : theme["user-name"]}`}>{x.firstName} {x.lastName}
                    <span className={styles["director-of-films"]}> email: {x.email}</span>
                </Link>)}
                <Activity mode={users && users.length ? "hidden" : "visible"}>
                    <section className={styles["trending-wrapper"]}>
                        <h2 className={styles["no-movies"]}>Nothing found</h2>
                    </section>
                </Activity>
            </section>

        </section>
    );
}