import { Link, useParams } from "react-router";
import useFetch from "../../hooks/useFetch";
import { convertDate } from "../../utils/convertDate";
import { getInitials } from "../../utils/getInitials";
import styles from "./UserProfile.module.css";
import theme from "../Theme.module.css";
import type { Movie, User } from "../../types/types";
import StarRating from "../comments/StarRating";
import { calculateReviewTotalScore } from "../../utils/calculateReviewTotalScore";
import usePageTitle from "../../hooks/usePageTitle";
import { Activity, useContext } from "react";
import Loading from "../loading/Loading";
import UserContext from "../../contexts/UserContext";

const initialState: User = {
    id: 0,
    createdAt: "",
    firstName: "",
    lastName: "",
    email: ""
};

type AddedReview = {
    id: string,
    createdAt: string,
    cinematographyScore: string,
    directorScore: string,
    performanceScore: string,
    screenplayScore: string
    movie: {
        title: string
    }
};

export default function UserPublic() {
    const userId = useParams().userId;
    const { data: user, isPending } = useFetch(`/users/profile/${userId}/public`, initialState);
    const { data: addedMovies } = useFetch<Movie[]>(`/users/added/movies/${userId}`, []);
    const { data: writtenReviews } = useFetch<AddedReview[]>(`/users/added/reviews/${userId}`, []);
    const { isDarkTheme } = useContext(UserContext);
    usePageTitle("Public Profile")

    const avatar = user?.avatarUrl ? user.avatarUrl : "";

    return (
        <div className={`${styles.wrapper} ${!isDarkTheme ? theme["white-theme"] : ""}`}>
            <Loading isPending={isPending} />
            <div className={styles.container}>

                {/* ─── Page header ─── */}
                <div className={`${styles.pageEyebrow} ${!isDarkTheme ? theme["pageEyebrow"] : ""}`}>Account</div>
                <h1 className={`${styles.pageTitle} ${!isDarkTheme ? theme["text"] : ""}`}>Profile</h1>

                {/* ─── Profile summary card ─── */}
                <div className={`${styles.profileCard} ${!isDarkTheme ? theme["movieCard"] : ""}`}>
                    <Activity mode={avatar ? "hidden" : "visible"}>
                        <div className={styles.avatarWrapper}>
                            <div className={styles.avatarFallback}>
                                {getInitials(user?.firstName, user?.lastName)}
                            </div>
                        </div>
                    </Activity>
                    <Activity mode={avatar ? "visible" : "hidden"}>
                        <div className={styles.avatarWrapper}>
                            <div className={styles.avatarFallback}>
                                <img src={avatar} className={styles["avatar"]}></img>
                            </div>
                        </div>
                    </Activity>

                    <div className={styles.profileInfo}>
                        <div className={`${styles.profileName} ${!isDarkTheme ? theme["text"] : ""}`}>
                            {user?.firstName} {user?.lastName}
                        </div>
                        <div className={styles.profileEmail}>{user?.email}</div>
                        <div className={styles.profileBadges}>
                            <span className={styles.badge}>Member since {convertDate(user?.createdAt)}</span>
                        </div>
                    </div>
                </div>

                {/* ─── Body ─── */}
                <div className={styles.body}>

                    {/* ── MAIN COLUMN ── */}
                    <div>

                        {/* Additional info */}
                        <section>

                            {/* Added movies */}
                            <section className={`${styles.sidebarCard} ${styles["additional-info-card"]} ${!isDarkTheme ? theme["movieCard"] : ""}`}>
                                <div className={styles.sidebarCardTitle}>Added movies</div>
                                <div className={styles.infoList}>
                                    <div className={styles.infoItem}>
                                        {addedMovies?.map((x) =>
                                            <p className={styles["written-reviews-container"]} key={x.id}>
                                                <div className={styles["favourites-wrapper"]}>
                                                    <Link className={`${styles["watchlist-title"]} ${!isDarkTheme ? theme["detail-genre-tag"] : ""}`} to={`/movies/${x.id}/details`}>{x.title}</Link>
                                                    <p className={styles["created-at"]}>{convertDate(x.createdAt)}</p>
                                                </div>
                                            </p>)}
                                    </div>
                                </div>
                            </section>

                            {/* Written reviews */}
                            <section className={`${styles.sidebarCard} ${styles["additional-info-card"]} ${!isDarkTheme ? theme["movieCard"] : ""}`}>
                                <div className={styles.sidebarCardTitle}>Written reviews</div>
                                <div className={styles.infoList}>
                                    <div className={styles.infoItem}>
                                        {writtenReviews?.map((x) =>
                                            <p className={styles["written-reviews-container"]} key={x.id}>
                                                <div className={styles["favourites-wrapper"]}>
                                                    <Link className={`${styles["watchlist-title"]} ${!isDarkTheme ? theme["detail-genre-tag"] : ""}`} to={`/review/${x.id}`}>{x.movie.title}</Link>
                                                    <StarRating rating={calculateReviewTotalScore(x.cinematographyScore, x.directorScore, x.performanceScore, x.screenplayScore)} />
                                                </div>
                                                <p className={styles["created-at"]}>{convertDate(x.createdAt)}</p>
                                            </p>)}
                                    </div>
                                </div>
                            </section>
                        </section>
                    </div>

                </div>
            </div>
        </div>
    );
}