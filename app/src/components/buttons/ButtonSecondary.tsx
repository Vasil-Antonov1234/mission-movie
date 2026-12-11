import type { ButtonProps } from "../../types/types";
import styles from "./Buttons.module.css";
import theme from "../Theme.module.css";
import { useContext } from "react";
import UserContext from "../../contexts/UserContext";

export default function ButtonSecondary({ text, addStyle: styleName, addStyle1: styleName1, clickHandler }: ButtonProps) {
    const { isDarkTheme } = useContext(UserContext);

    return (
        // <button onClick={clickHandler} className={`${styles["cta-btn"]} ${styles["cta-btn--secondary"]} ${styles[`${styleName}`]} ${styles[`${styleName1}`]}`}>{text}</button>
        <button className={`${styles["cta-btn"]} ${isDarkTheme ? styles["cta-btn--secondary"] : theme["cta-btn--secondary"]} ${isDarkTheme ? styles[`${styleName}`] : theme[`${styleName}`]} ${isDarkTheme ? styles[`${styleName1}`] : theme[`${styleName1}`]}`} onClick={clickHandler}>{text}</button>
    );
}