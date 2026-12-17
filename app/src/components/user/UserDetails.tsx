import { useNavigate, useParams } from "react-router"
import useFetch from "../../hooks/useFetch"
import { getInitials } from "../../utils/getInitials"
import styles from "./UserProfile.module.css";
import { Activity, useContext, useState } from "react";
import UserContext from "../../contexts/UserContext";
import type { User } from "../../types/types";
import { convertDate } from "../../utils/convertDate";
import { toast } from "react-toastify";
import { errorMessageHandler } from "../../utils/errorUtil";
import ConfirmModal from "../trailer-modal/ConfirmModal";
import Loading from "../loading/Loading";
import theme from "../Theme.module.css";

const initialState: User = {
    id: 0,
    accessToken: "",
    createdAt: "",
    email: "",
    firstName: "",
    lastName: "",
    isGoogleUser: false,
    role: "USER"
};

const initialMovieCount = { count: "0" };


export default function UserDetails() {
    const userId = useParams().userId;
    const { user, isDarkTheme } = useContext(UserContext);
    const { data, request, isPending } = useFetch(`/users/${userId}`, initialState, { accessToken: user.accessToken });
    const { data: addedFilmsCount } = useFetch(`/users/added-films-count/${userId}`, initialMovieCount);
    const { data: writtenReviews } = useFetch(`/reviews/${userId}/count`, [], { accessToken: user.accessToken });
    const [showConfirm, setShowConfirm] = useState(false);

    const navigate = useNavigate();

    const avatar = data?.avatarUrl ? data.avatarUrl : "";

    async function deleteProfileHandler() {

        try {
            await request(`/users/${userId}/admin-delete`, "DELETE", { accessToken: user.accessToken })
            toast.dark(`Profile: ${data?.email} has been deleted!`);

            navigate("/users/profile");
        } catch (error) {
            errorMessageHandler(error);
        };
    };

    return (
        <div className={`${styles.wrapper} ${!isDarkTheme ? theme["white-theme"] : ""}`}>
            <Loading isPending={isPending} />
            <Activity mode={showConfirm ? "visible" : "hidden"}>
                <ConfirmModal
                    text={`Are you sure you want to delete the frofile associated with email: ${data?.email}? This action is irreversible!`}
                    onCancel={() => setShowConfirm(false)}
                    onConfirm={deleteProfileHandler}
                />
            </Activity>
            <div className={styles.container}>

                {/* ─── Page header ─── */}
                <div className={`${styles.pageEyebrow} ${!isDarkTheme ? theme["pageEyebrow"] : ""}`}>Account</div>
                <h1 className={`${styles.pageTitle} ${!isDarkTheme ? theme["text"] : ""}`}>Profile</h1>

                {/* ─── Profile summary card ─── */}
                <div className={`${styles.profileCard} ${!isDarkTheme ? theme["movieCard"] : ""}`}>
                    <Activity mode={avatar ? "hidden" : "visible"}>
                        <div className={styles.avatarWrapper}>
                            <div className={`${styles.avatarFallback} ${!isDarkTheme ? theme["avatarFallback"] : ""}`}>
                                {getInitials(data?.firstName, data?.lastName)}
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
                            {`${data?.firstName} ${data?.lastName}`}
                        </div>
                        <div className={styles.profileEmail}>{data?.email}</div>
                        <div className={styles.profileBadges}>
                            <span className={styles.badge}>Member since {convertDate(data?.createdAt)}</span>
                            {data?.isGoogleUser && (
                                <span className={`${styles.badge} ${styles.badgeGoogle}`}>
                                    Google account
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* ─── Body ─── */}
                <div className={styles.body}>

                    {/* ── MAIN COLUMN ── */}
                    <div>

                        {/* ── Profile info card ── */}
                        <div className={`${styles.card} ${!isDarkTheme ? theme["movieCard"] : ""}`}>
                            <div className={styles.cardHeader}>
                                <div>
                                    <div className={styles.cardEyebrow}>Personal</div>
                                    <div className={`${styles.cardTitle} ${!isDarkTheme ? theme["text"] : ""}`}>Profile Information</div>
                                </div>
                            </div>

                            <div className={styles.formGrid}>

                                {/* First name */}
                                <div className={styles.field}>
                                    <div className={styles.label} >First name</div>
                                    <div className={styles.names}>{data?.firstName}</div>
                                </div>

                                {/* Last name */}
                                <div className={styles.field}>
                                    <div className={styles.label} >Last name</div>
                                    <div className={styles.names}>{data?.lastName}</div>
                                </div>

                                {/* Email */}
                                <div className={styles.field}>
                                    <div className={styles.label} >Email</div>
                                    <div className={styles.names}>{data?.email}</div>
                                </div>
                            </div>
                        </div>

                        <div className={styles.statsRow}>
                            <div className={`${styles.statCard} ${!isDarkTheme ? theme["box"] : ""}`}>
                                <div className={`${styles.statValue} ${!isDarkTheme ? theme["pageEyebrow"] : ""}`}>{addedFilmsCount?.count}</div>
                                <div className={styles.statLabel}>Films added</div>
                            </div>
                            <div className={`${styles.statCard} ${!isDarkTheme ? theme["box"] : ""}`}>
                                <div className={`${styles.statValue} ${!isDarkTheme ? theme["pageEyebrow"] : ""}`}>{writtenReviews}</div>
                                <div className={styles.statLabel}>Written reviews</div>
                            </div>
                        </div>
                    </div>


                    {/* ── SIDEBAR ── */}
                    <aside>

                        {/* Account info */}
                        <div className={`${styles.sidebarCard} ${!isDarkTheme ? theme["box"] : ""}`}>
                            <div className={`${styles.sidebarCardTitle} ${!isDarkTheme ? theme["text"] : ""}`}>Account Details</div>
                            <div className={styles.infoList}>
                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Member since</span>
                                    <span className={`${styles.infoValue} ${!isDarkTheme ? theme["text"] : ""}`}>{convertDate(data?.createdAt)}</span>
                                </div>
                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Sign-in method</span>
                                    <span className={`${styles.infoValue} ${!isDarkTheme ? theme["text"] : ""}`}>
                                        {data?.isGoogleUser ? "Google OAuth" : "Email & password"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Danger zone */}
                        <div className={`${styles.dangerCard} ${!isDarkTheme ? theme["dangerCard"] : ""}`}>
                            <div className={`${styles.dangerTitle} ${!isDarkTheme ? theme["text-inverse"] : ""}`}>Danger Zone</div>
                            <p className={`${styles.dangerText} ${!isDarkTheme ? theme["text-inverse"] : ""}`}>
                                {`Permanently delete the account with email: ${data?.email} and all associated data. This action cannot be undone.`}
                            </p>
                            <button className={`${styles.btnDanger} ${!isDarkTheme ? theme["btnDanger"] : ""}`} onClick={() => setShowConfirm(true)} >
                                Delete account
                            </button>
                        </div>

                    </aside>
                </div>
            </div>
        </div>
    )
}