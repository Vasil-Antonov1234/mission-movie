import { Activity, useContext, useState } from "react";
import styles from "./CommentsSection.module.css";
import theme from "../Theme.module.css";
import type { CommentData } from "../../types/types";
import Comment from "./Comment";
import ButtonPrimary from "../buttons/ButtonPrimary";
import UserContext from "../../contexts/UserContext";
import { useParams } from "react-router";
import { errorMessageHandler } from "../../utils/errorUtil";
import useFetch from "../../hooks/useFetch";
import useReduceState from "../../hooks/useReduceState";

type CommentsSectionProps = {
    owner: boolean,
    onRate: (userRating: number) => Promise<void>,
    hasRated: boolean
}

export default function CommentsSection({ owner, onRate, hasRated }: CommentsSectionProps) {
    const [userRating, setUserRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const { isAuthenticated, user, isDarkTheme } = useContext(UserContext);
    const { request } = useFetch();

    const movieId = useParams().movieId
    const { data: commentsData, dispatch } = useReduceState(`comments/${movieId}`, "GET", {}, [])


    async function commentHandler(formData: FormData) {
        const content: string | null | File = formData.get("content");

        if (!content || (content && typeof (content) === "string" && !content.trim())) {
            return;
        };

        const commentData = {
            content,
            movieId
        }

        try {
            const newComment = await request("/comments/create", "POST", { accessToken: user.accessToken }, commentData);
            const newCommentData: CommentData = {
                ...newComment,
                user: {
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email
                }
            }

            dispatch({
                type: "ADD",
                payload: [newCommentData]
            });
        } catch (error) {
            errorMessageHandler(error);
        };
    };

    async function deleteCommentHandler(commentId: number) {
        try {
            await request(`/comments/${commentId}/delete`, "DELETE", { accessToken: user.accessToken });

            dispatch({
                type: "REMOVE",
                payload: commentsData,
                recordId: commentId
            })
        } catch (error) {
            errorMessageHandler(error);
        };
    }

    return (
        <section className={styles["comments-section"]}>
            <div className={`${styles["section-label"]} ${!isDarkTheme ? theme["section-label"] : ""}`}>Community</div>
            <h2 className={`${styles["synopsis-heading"]} ${!isDarkTheme ? theme["synopsis-heading"] : ""}`}>Comments</h2>

            {/* Rate this film */}
            <Activity mode={isAuthenticated && !owner ? "visible" : "hidden"}>
                <form className={styles["rate-film-container"]} action={commentHandler}>
                    <Activity mode={hasRated ? "hidden" : "visible"}>
                        <div className={styles["rate-wrapper"]}>
                            <span className={styles["rate-film-label"]}>Rate this film:</span>
                            <div className={styles["stars-container"]}>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                                    <span
                                        key={star}
                                        onClick={() => setUserRating(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        className={star <= (hoverRating || userRating) ? `${styles["star"]} ${styles["star-gold"]}` : `${isDarkTheme ? styles["star"] : theme["star"]}`}
                                    >
                                        ★
                                    </span>
                                ))}
                            </div>
                            {userRating > 0 && (
                                <span className={isDarkTheme ? styles["user-rating"] : theme["user-rating"]}>
                                    {["", "Poor", "Poor", "Fair", "Fair", "Fair", "Good", "Good", "Great", "Great", "Masterpiece"][userRating]}
                                </span>
                            )}
                            <ButtonPrimary text="Rate" clickHandler={() => onRate(userRating)} />
                        </div>
                    </Activity>
                    <div className={styles["rate-wrapper"]}>
                        <textarea className={`${styles["comment-item"]} ${!isDarkTheme ? theme["comment-item"] : ""}`} placeholder="Write a comment..." name="content"></textarea>
                        <ButtonPrimary text="Submit" />
                    </div>
                </form>
            </Activity>

            <div className={styles["comments-list"]}>
                {commentsData.map((comment) => (
                    <Comment key={comment.id} comment={comment} onDelete={deleteCommentHandler} />
                ))}
            </div>
            <Activity mode={commentsData.length ? "hidden" : "visible"}>
                <h2 className={`${styles["nothing-yet"]} ${!isDarkTheme ? theme["no-cats"] : ""}`}>No comments yet</h2>
            </Activity>
        </section>
    );
}