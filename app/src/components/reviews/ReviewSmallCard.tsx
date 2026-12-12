import { Link } from "react-router";
import styles from "./ReviewCard.module.css"
import type { ReviewSmall } from "../../types/types";
import { convertDate } from "../../utils/convertDate";
import theme from "../Theme.module.css";
import { useContext } from "react";
import UserContext from "../../contexts/UserContext";

export default function ReviewSmallCard( review: ReviewSmall ) {
    const { isDarkTheme } = useContext(UserContext);

    return (
        <Link to={`/review/${review.id}`} className={`${isDarkTheme ? styles["review-card"] : theme["review-card"]} ${styles["review-card-small"]}`}>
            <div className={styles["text-wrapper"]}>
                <p className={`${isDarkTheme ? styles["review-card-excerpt"] : theme["review-card-excerpt"]} ${styles["review-card-excerpt-small"]}`}>"{review.review}"</p>
                <span className={styles["ellipsis"]}>...</span>
            </div>
            <div className={styles["review-card-meta"]}>
                <span className={styles["review-card-author"]}>— {review.user.firstName} {review.user.lastName}</span>
                <span className={styles["review-card-date"]}>{convertDate(review.createdAt)}</span>
            </div>
        </Link>
    );
}