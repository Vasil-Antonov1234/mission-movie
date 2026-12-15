import { useContext, useState } from "react";
import useForm from "../../hooks/useForm";
import styles from "./CreateEditMovie.module.css";
import type { ValidateErrors } from "../../types/types";
import { validate } from "../../utils/validate";
import useFetch from "../../hooks/useFetch";
import UserContext from "../../contexts/UserContext";
import { useNavigate, useParams } from "react-router";
import { errorMessageHandler } from "../../utils/errorUtil";
import usePageTitle from "../../hooks/usePageTitle";
import theme from "../Theme.module.css";

const initialValues = {
    firstName: "",
    lastName: "",
    bornDate: "",
    placeOfBorn: "",
    imageUrl: "",
    imdbProfile: "",
    wikipedia: "",
    biography: "",
    awards: ""
};

// const initialStateActor: Actor = {
//         id: 0,
//         firstName: "",
//         lastName: ""
//     }

function isValidUrl(url: string): boolean {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
};

export default function CreateEditCast() {
    const castId = useParams().castId;
    const { data, setData, formInputRegister, currentData: actor } = useForm(initialValues, undefined, castId);
    const [errors, setErrors] = useState<ValidateErrors>({});
    const [touched, setTouched] = useState<ValidateErrors>({});
    const { request } = useFetch();
    const { user, onLogout, isDarkTheme } = useContext(UserContext);
    const navigate = useNavigate();

    usePageTitle("Actor Management")

    async function actionHandler() {
        const fieldErrors = validate(data);
        setTouched(fieldErrors);

        if (Object.keys(fieldErrors).length > 0) {
            return;
        };

        try {
            let result = "";

            if (castId) {
                // Edit cast
                result = await request(`/casts/${castId}`, "PATCH", { accessToken: user.accessToken }, data);
            } else {
                // Create cast
                result = await request("/casts/create", "POST", { accessToken: user.accessToken }, data);
            }

            if (result === "Invalid token" || result === "Unauthorized") {
                onLogout("/login");
            };

            setErrors({});

            if (castId) {
				return navigate(`/casts/${castId}/details`);
			}

            navigate("/");
        } catch (error) {
            const errorMessage = errorMessageHandler(error);

            if (errorMessage === "Invalid token") {
                onLogout("/login");
            };
        }
    };

    function validateHandler(event: React.BaseSyntheticEvent) {
        setTouched((state) => ({
            ...state,
            [event.target.name]: true
        }));

        const fieldErrors = validate(data);

        setErrors(fieldErrors);
    };

    function handleReset() {
        setErrors({});
        setTouched({});

        if (actor) {
            setData(actor);
        } else {
            setData(initialValues);
        };
    }

    const showImagePreview = data.imageUrl.trim() !== "" && isValidUrl(data.imageUrl);

    return (
        <div className={`${styles.wrapper} ${!isDarkTheme ? theme["white-theme"] : ""}`}>
            <div className={styles.container}>

                {/* ─── Page header ─── */}
                <div className={`${styles.pageEyebrow} ${!isDarkTheme ? theme["pageEyebrow"] : ""}`}>Cast Management</div>
                <h1 className={`${styles.pageTitle} ${!isDarkTheme ? theme["text"] : ""}`}>{actor ? `Edit` : "Add a new actor"}</h1>
                <p className={styles.pageSubtitle}>
                    {castId ? "Change the details below to edit the actor in the collection." : "Fill in the details below to add an actor to the collection."}
                </p>

                <form action={actionHandler} noValidate>

                    {/* ─── Card 1: Personal info ─── */}
                    <div className={`${styles.card} ${!isDarkTheme ? theme["card"] : ""}`}>
                        <div className={styles.cardTitle}>Personal information</div>

                        <div className={styles.formGrid}>

                            {/* First name */}
                            <div className={`${styles.field} ${styles.colSpan2}`}>
                                <label className={styles.label} htmlFor="firstName">
                                    First name <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
                                </label>
                                <input
                                    id="firstName"
                                    {...formInputRegister("firstName")}
                                    type="text"
                                    className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.firstName && touched.firstName ? ` ${styles["input--error"]}` : ""}`}
                                    placeholder="e.g. John"
                                    autoComplete="off"
                                    onBlur={validateHandler}
                                />
                                {touched.firstName && <span className={styles.errorMsg}>{errors.firstName}</span>}
                            </div>

                            {/* Last name */}
                            <div className={`${styles.field} ${styles.colSpan2}`}>
                                <label className={styles.label} htmlFor="lastName">
                                    Last name <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
                                </label>
                                <input
                                    id="lastName"
                                    {...formInputRegister("lastName")}
                                    type="text"
                                    className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.lastName && touched.lastName ? ` ${styles["input--error"]}` : ""}`}
                                    placeholder="e.g. Doe"
                                    autoComplete="off"
                                    onBlur={validateHandler}
                                />
                                {touched.lastName && <span className={styles.errorMsg}>{errors.lastName}</span>}
                            </div>

                            {/* Birthday */}
                            <div className={styles.field}>
                                <label className={styles.label} htmlFor="bornDate">
                                    Birthday <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
                                </label>
                                <input
                                    id="bornDate"
                                    {...formInputRegister("bornDate")}
                                    type="text"
                                    className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.bornDate && touched.bornDate ? ` ${styles["input--error"]}` : ""}`}
                                    placeholder="e.g. November 28, 1982"
                                    onBlur={validateHandler}
                                />
                                {touched.bornDate && <span className={styles.errorMsg}>{errors.bornDate}</span>}
                            </div>

                            {/* Place of born */}
                            <div className={styles.field}>
                                <label className={styles.label} htmlFor="placeOfBorn">
                                    Place of born <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
                                </label>
                                <input
                                    id="placeOfBorn"
                                    {...formInputRegister("placeOfBorn")}
                                    type="text"
                                    className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.placeOfBorn && touched.placeOfBorn ? ` ${styles["input--error"]}` : ""}`}
                                    placeholder="e.g. Los Angeles, USA"
                                    onBlur={validateHandler}
                                />
                                {touched.placeOfBorn && <span className={styles.errorMsg}>{errors.placeOfBorn}</span>}
                            </div>
                        </div>
                    </div>

                    {/* ─── Card 2: Media ─── */}
                    <div className={`${styles.card} ${!isDarkTheme ? theme["card"] : ""}`}>
                        <div className={styles.cardTitle}>Links</div>

                        <div className={styles.formGrid}>

                            {/* Image URL */}
                            <div className={styles.field}>
                                <label className={styles.label} htmlFor="imageUrl">
                                    Image <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
                                </label>
                                <input
                                    id="imageUrl"
                                    {...formInputRegister("imageUrl")}
                                    type="url"
                                    className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.imageUrl && touched.imageUrl ? ` ${styles["input--error"]}` : ""}`}
                                    placeholder="https://…"
                                    onBlur={validateHandler}
                                />
                                {touched.imageUrl && <span className={styles.errorMsg}>{errors.imageUrl}</span>}

                                {/* Live image preview */}
                                <div className={`${styles.posterPreviewWrapper} ${!isDarkTheme ? theme["posterPreviewWrapper"] : ""}`}>
                                    {showImagePreview ? (
                                        <img
                                            src={data.imageUrl}
                                            alt="Image preview"
                                            className={styles.posterPreviewImg}
                                            onBlur={validateHandler}
                                        // onError={() => setPosterError(true)}
                                        />
                                    ) : (
                                        <div className={styles.posterPreviewEmpty}>
                                            <span className={styles.posterPreviewIcon}>🎬</span>
                                            <span className={styles.posterPreviewText}>Image preview</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className={styles.field}>
                                {/* IMDb Profile */}
                                <label className={styles.label} htmlFor="imdbProfile">
                                    IMDb Profile <span className={styles.required}></span>
                                </label>
                                <input
                                    id="imdbProfile"
                                    {...formInputRegister("imdbProfile")}
                                    type="url"
                                    className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.imdbProfile && touched.imdbProfile ? ` ${styles["input--error"]}` : ""}`}
                                    placeholder="https://…"
                                    onBlur={validateHandler}
                                />
                                {touched.imdbProfile && <span className={styles.errorMsg}>{errors.imdbProfile}</span>}

                                {/* Wikipedia */}
                                <label className={styles.label} htmlFor="wikipedia">
                                    Wikipedia Profile <span className={styles.required}></span>
                                </label>
                                <input
                                    id="wikipedia"
                                    {...formInputRegister("wikipedia")}
                                    type="url"
                                    className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.wikipedia && touched.wikipedia ? ` ${styles["input--error"]}` : ""}`}
                                    placeholder="https://…"
                                    onBlur={validateHandler}
                                />
                                {touched.wikipedia && <span className={styles.errorMsg}>{errors.wikipedia}</span>}
                            </div>

                        </div>
                    </div>

                    {/* ─── Card 4: Aditional information ─── */}
                    <div className={`${styles.card} ${!isDarkTheme ? theme["card"] : ""}`}>
                        <div className={styles.cardTitle}>Additional information</div>

                        {/* Biography */}
                        <div className={styles.field}>
                            <label className={styles.label} htmlFor="biography">
                                Biography
                            </label>
                            <textarea
                                id="biography"
                                {...formInputRegister("biography")}
                                className={`${styles.textarea} ${!isDarkTheme ? theme["box"] : ""} ${errors.biography && touched.biography ? ` ${styles["input--error"]}` : ""}`}
                                placeholder="Write a short biography..."
                                rows={5}
                                onBlur={validateHandler}
                            />
                            {touched.biography && <span className={styles.errorMsg}>{errors.biography}</span>}
                            <span className={styles.inputHint}>
                                {data.biography.trim().length} characters
                                {data.biography.trim().length > 0 && data.biography.trim().length < 30
                                    ? ` — ${30 - data.biography.trim().length} more needed`
                                    : ""}
                            </span>
                        </div>

                        {/* Awards */}
                        <div className={styles.field}>
                            <label className={styles.label} htmlFor="awards">
                                Awards
                            </label>
                            <textarea
                                id="awards"
                                {...formInputRegister("awards")}
                                className={`${styles.textarea} ${!isDarkTheme ? theme["box"] : ""} ${errors.awards && touched.awards ? ` ${styles["input--error"]}` : ""}`}
                                placeholder="Example: Golden Globes - Best Actor 2024..."
                                rows={5}
                                onBlur={validateHandler}
                            />
                            {touched.awards && <span className={styles.errorMsg}>{errors.awards}</span>}
                        </div>
                    </div>

                    {/* ─── Actions ─── */}
                    <div className={styles.actions}>
                        <button
                            type="button"
                            className={isDarkTheme ? styles.btnSecondary : theme["btnSecondary"]}
                            onClick={handleReset}
                        >
                            Reset
                        </button>
                        <button
                            type="submit"
                            className={styles.btnPrimary}
                        // disabled={loading}
                        >
                            {castId ? "Edit" : "Add an actor"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}