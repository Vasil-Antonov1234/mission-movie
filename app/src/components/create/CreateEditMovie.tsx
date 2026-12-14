import styles from "./CreateEditMovie.module.css";
import useForm from "../../hooks/useForm";
import useFetch from "../../hooks/useFetch";
import { Activity, useContext, useState } from "react";
import UserContext from "../../contexts/UserContext";
import type { Movie, ValidateErrors } from "../../types/types";
import { genres, validate } from "../../utils/validate";
import { useNavigate, useParams } from "react-router";
import { errorMessageHandler } from "../../utils/errorUtil";
import usePageTitle from "../../hooks/usePageTitle";
import { toast } from "react-toastify";
import theme from "../Theme.module.css";

const currentYear = new Date().getFullYear();

const initialValues = {
	title: "",
	year: "",
	rating: "1.0",
	totalRating: "0",
	genre: "",
	poster: "",
	synopsis: "",
	duration: "",
	director: "",
	trailerUrl: "",
	tagline: "",
	writtenBy: "",
	studio: "",
	releaseDate: "",
	language: "",
	country: "",
	budget: "",
	boxOffice: ""
};

function isValidUrl(url: string): boolean {
	try {
		new URL(url);
		return true;
	} catch {
		return false;
	}
}

export default function CreateEditMovie() {
	const movieId = useParams().movieId;
	const { formInputRegister, registerMultipleSelectInput, data, setData, currentData } = useForm(initialValues, movieId);
	const { user, onLogout, isDarkTheme } = useContext(UserContext);
	const { request } = useFetch();
	const [errors, setErrors] = useState<ValidateErrors>({});
	const [touched, setTouched] = useState<ValidateErrors>({});
	const navigate = useNavigate();

	const [uploading, setUploading] = useState(false);

	usePageTitle("Movie Management")

	function validateHandler(event: React.BaseSyntheticEvent) {
		setTouched((state) => ({
			...state,
			[event.target.name]: true
		}));

		const fieldErrors = validate(data);
		setErrors(fieldErrors);
	};

	async function actionHandler() {
		const fieldErrors = validate(data);
		setErrors(fieldErrors);
		setTouched(fieldErrors);

		if (Object.keys(fieldErrors).length > 0) {
			return;
		};

		let completedData: Movie = {
			genre: "",
			poster: "",
			title: ""
		};

		if (!movieId) {
			completedData = {
				...data,
				totalRating: data.rating
			}
		} else {
			completedData = data
		}

		const loadintText = {
			start: "",
			end: ""
		};

		if (!movieId) {
			loadintText.start = `Adding ${completedData.title} to the reel list...`;
			loadintText.end = `${completedData.title} has been added successfully!`;
		};

		if (movieId) {
			loadintText.start = `Updating ${completedData.title} in the reel list...`;
			loadintText.end = `${completedData.title} has been updated successfully!`
		};

		const toatsId = toast.loading(loadintText.start);

		try {
			let result = "";

			if (movieId) {
				// Update movie
				result = await request(`/movies/${movieId}`, "PATCH", { accessToken: user.accessToken }, completedData);
			} else {
				// Create movie
				result = await request("/movies/create", "POST", { accessToken: user.accessToken }, completedData);
			};

			if (result === "Invalid token" || result === "Unauthorized") {
				onLogout("/login");
			};

			setErrors({});

			if (movieId) {
				return navigate(`/movies/${movieId}/details`);
			}

			navigate("/movies/catalog");
		} catch (error) {
			const errorMessage = errorMessageHandler(error);

			if (errorMessage === "Invalid token") {
				onLogout("/login");
			};
		} finally {
			toast.dismiss(toatsId);
			toast.success(loadintText.end);
		};
	}

	const handleReset = () => {
		setTouched({});
		setErrors({});

		if (currentData) {
			setData(currentData);
		} else {
			setData(initialValues);
		};
	};

	async function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
		const file = event.target.files?.[0];

		if (!file) {
			return;
		};

		setUploading(true);
		const toatsId = toast.loading("Uploading...");

		const formData = new FormData();
		formData.append("poster", file);

		if (!user || !user.accessToken) {
			return;
		};

		try {
			const response = await fetch(`${import.meta.env.VITE_API_URL}/upload/poster`, {
				method: "POST",
				headers: {
					"authorization": user.accessToken
				},
				body: formData
			})

			const result = await response.json();

			setData((state) => ({
				...state,
				poster: result.url
			}));

		} catch (error) {
			errorMessageHandler(error);
		} finally {
			setUploading(false);
			toast.dismiss(toatsId);
		};
	};

	const showPosterPreview = data.poster.trim() !== "" && isValidUrl(data.poster);

	return (
		<div className={`${styles.wrapper} ${!isDarkTheme ? theme["white-theme"] : ""}`}>
			<div className={styles.container}>

				{/* ─── Page header ─── */}
				<div className={`${styles.pageEyebrow} ${!isDarkTheme ? theme["pageEyebrow"] : ""}`}>Film Management</div>
				<h1 className={`${styles.pageTitle} ${!isDarkTheme ? theme["text"] : ""}`}>{movieId ? `Edit Movie ${data.title}` : "Add a New Movie"}</h1>
				<p className={styles.pageSubtitle}>
					{movieId ? "Modify the details below to update the movie information." : "Fill in the details below to add a film to the movies catalogue."}
				</p>

				<form action={actionHandler} noValidate>

					{/* ─── Card 1: Core info ─── */}
					<div className={`${styles.card} ${!isDarkTheme ? theme["card"] : ""}`}>
						<div className={styles.cardTitle}>Core Information</div>

						<div className={styles.formGrid}>

							{/* Title */}
							<div className={`${styles.field} ${styles.colSpan2}`}>
								<label className={styles.label} htmlFor="title">
									Title <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="title"
									{...formInputRegister("title")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.title && touched.title ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. Oppenheimer"
									autoComplete="off"
									onBlur={validateHandler}
								/>
								{touched.title && <span className={styles.errorMsg}>{errors.title}</span>}
							</div>

							{/* Tagline */}
							<div className={`${styles.field} ${styles.colSpan2}`}>
								<label className={styles.label} htmlFor="tagline">
									Tagline <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="tagline"
									{...formInputRegister("tagline")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.tagline && touched.tagline ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. A Brand New Day starts now."
									autoComplete="off"
									onBlur={validateHandler}
								/>
								{touched.tagline && <span className={styles.errorMsg}>{errors.tagline}</span>}
							</div>

							{/* Director */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="director">
									Director <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="director"
									{...formInputRegister("director")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.director && touched.director ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. Christopher Nolan"
									onBlur={validateHandler}
								/>
								{touched.director && <span className={styles.errorMsg}>{errors.director}</span>}
							</div>

							{/* Written by */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="writtenBy">
									Written by <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="writtenBy"
									{...formInputRegister("writtenBy")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.writtenBy && touched.writtenBy ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. Manel Santisteban"
									onBlur={validateHandler}
								/>
								{touched.writtenBy && <span className={styles.errorMsg}>{errors.writtenBy}</span>}
							</div>

							{/* Genre */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="genre">
									Genre <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<select
									id="genre"
									{...registerMultipleSelectInput("genre")}
									multiple
									size={7}
									onBlur={validateHandler}
									className={`${styles.input} ${!isDarkTheme ? theme["select"] : ""} ${errors.genre && touched.genre ? ` ${styles["input--error"]}` : ""}`}
								>
									{genres.map((genre) => (
										<option key={genre} value={genre}>
											{genre}
										</option>
									))}
								</select>
								{touched.genre && <span className={styles.errorMsg}>{errors.genre}</span>}
							</div>
							<span className={`${styles.label} ${isDarkTheme ? styles.genre : theme["genre"]}`}>{data.genre}</span>
						</div>
					</div>

					{/* ─── Card 2: Details ─── */}
					<div className={`${styles.card} ${!isDarkTheme ? theme["card"] : ""}`}>
						<div className={styles.cardTitle}>Film Details</div>

						<div className={styles.formGridThree}>

							{/* Release date */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="releaseDate">
									Release date <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="releaseDate"
									type="text"
									{...formInputRegister("releaseDate")}
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.releaseDate && touched.releaseDate ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. May 2"
									onBlur={validateHandler}
								/>
								{touched.releaseDate && <span className={styles.errorMsg}>{errors.releaseDate}</span>}
							</div>

							{/* Year */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="year">
									Year <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="year"
									type="number"
									{...formInputRegister("year")}
									min={1888}
									max={currentYear + 5}
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.year && touched.year ? ` ${styles["input--error"]}` : ""}`}
									placeholder={String(currentYear)}
									onBlur={validateHandler}
								/>
								{touched.year && <span className={styles.errorMsg}>{errors.year}</span>}
							</div>

							{/* Duration */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="duration">
									Duration <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="duration"
									{...formInputRegister("duration")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.duration && touched.duration ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. 2h 46m"
									onBlur={validateHandler}
								/>
								{touched.duration && <span className={styles.errorMsg}>{errors.duration}</span>}
								{errors.duration && (
									<span className={styles.inputHint}>Format: 2h 15m</span>
								)}
							</div>

							{/* Studio */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="studio">
									Studio <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="studio"
									{...formInputRegister("studio")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.studio && touched.studio ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. Netflix"
									onBlur={validateHandler}
								/>
								{touched.studio && <span className={styles.errorMsg}>{errors.studio}</span>}
							</div>

							{/* Language */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="language">
									Language <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="language"
									{...formInputRegister("language")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.language && touched.language ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. English"
									onBlur={validateHandler}
								/>
								{touched.language && <span className={styles.errorMsg}>{errors.language}</span>}
							</div>

							{/* Country */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="country">
									Country <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="country"
									{...formInputRegister("country")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.country && touched.country ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. USA"
									onBlur={validateHandler}
								/>
								{touched.country && <span className={styles.errorMsg}>{errors.country}</span>}
							</div>

							{/* Budget */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="budget">
									Budget <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="budget"
									{...formInputRegister("budget")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.budget && touched.budget ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. $100M"
									onBlur={validateHandler}
								/>
								{touched.budget && <span className={styles.errorMsg}>{errors.budget}</span>}
							</div>

							{/* BoxOffice */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="boxOffice">
									BoxOffice <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="boxOffice"
									{...formInputRegister("boxOffice")}
									type="text"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.boxOffice && touched.boxOffice ? ` ${styles["input--error"]}` : ""}`}
									placeholder="e.g. $100 000M"
									onBlur={validateHandler}
								/>
								{touched.boxOffice && <span className={styles.errorMsg}>{errors.boxOffice}</span>}
							</div>

							{/* Rating */}
							<Activity mode={movieId ? "hidden" : "visible"}>
								<div className={styles.field}>
									<label className={styles.label} htmlFor="rating">
										Rating
									</label>
									<div className={styles.ratingRow}>
										<input
											id="rating"
											{...formInputRegister("rating")}
											type="range"
											min={1}
											max={10}
											step={0.1}
											className={styles.ratingSlider}
											onBlur={validateHandler}
										/>
										<span className={styles.ratingBadge}>★ {Number(data.rating).toFixed(1)}</span>
									</div>
									{touched.rating && <span className={styles.errorMsg}>{errors.rating}</span>}
								</div>
							</Activity>

						</div>
					</div>


					{/* ─── Card 3: Media ─── */}
					<div className={`${styles.card} ${!isDarkTheme ? theme["card"] : ""}`}>
						<div className={styles.cardTitle}>Media & Links</div>

						<label htmlFor="posterUpload" className={isDarkTheme ? styles["upload-btn"] : theme["upload-btn"]}>Upload image</label>
						<input
							id="posterUpload"
							type="file"
							className={styles["hidden-upload"]}
							accept="image/jpeg,image/png,image/webp"
							onChange={uploadImage}
							disabled={uploading}
						/>

						<div className={styles.formGrid}>

							{/* Poster URL */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="posterUrl">
									Or populate an URL here <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
								</label>
								<input
									id="posterUrl"
									{...formInputRegister("poster")}
									type="url"
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.poster && touched.poster ? ` ${styles["input--error"]}` : ""}`}
									placeholder="https://…"
									onBlur={validateHandler}
								/>
								{touched.poster && <span className={styles.errorMsg}>{errors.poster}</span>}

								{/* Live poster preview */}
								<div className={`${styles.posterPreviewWrapper} ${!isDarkTheme ? theme["posterPreviewWrapper"] : ""}`}>
									{showPosterPreview ? (
										<img
											src={data.poster}
											alt="Poster preview"
											className={styles.posterPreviewImg}
											onBlur={validateHandler}
										// onError={() => setPosterError(true)}
										/>
									) : (
										<div className={styles.posterPreviewEmpty}>
											<span className={styles.posterPreviewIcon}>🎬</span>
											<span className={styles.posterPreviewText}>Poster preview</span>
										</div>
									)}
								</div>
							</div>

							{/* Trailer URL */}
							<div className={styles.field}>
								<label className={styles.label} htmlFor="trailerUrl">
									Trailer URL
								</label>
								<input
									id="trailerUrl"
									type="url"
									{...formInputRegister("trailerUrl")}
									className={`${styles.input} ${!isDarkTheme ? theme["box"] : ""} ${errors.trailerUrl && touched.trailerUrl ? ` ${styles["input--error"]}` : ""}`}
									placeholder="https://youtube.com/…"
									onBlur={validateHandler}
								/>
								{touched.trailerUrl && <span className={styles.errorMsg}>{errors.trailerUrl}</span>}
								{!errors.trailerUrl && (
									<span className={styles.inputHint}>Optional — YouTube or Vimeo link</span>
								)}
							</div>

						</div>
					</div>

					{/* ─── Card 4: Synopsis ─── */}
					<div className={`${styles.card} ${!isDarkTheme ? theme["card"] : ""}`}>
						<div className={styles.cardTitle}>Description</div>

						<div className={styles.field}>
							<label className={styles.label} htmlFor="synopsis">
								Synopsis <span className={isDarkTheme ? styles.required : theme["required"]}>*</span>
							</label>
							<textarea
								id="synopsis"
								{...formInputRegister("synopsis")}
								className={`${styles.textarea} ${!isDarkTheme ? theme["box"] : ""} ${errors.synopsis && touched.synopsis ? ` ${styles["input--error"]}` : ""}`}
								placeholder="Write a short description of the film…"
								rows={5}
								onBlur={validateHandler}
							/>
							{touched.synopsis && <span className={styles.errorMsg}>{errors.synopsis}</span>}
							<span className={styles.inputHint}>
								{data.synopsis.trim().length} characters
								{data.synopsis.trim().length > 0 && data.synopsis.trim().length < 30
									? ` — ${30 - data.synopsis.trim().length} more needed`
									: ""}
							</span>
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
							{movieId ? "Edit movie" : "Add Movie"}
						</button>
					</div>

				</form>
			</div>
		</div>
	);
}
