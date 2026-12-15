import type { User, UserCtx } from "../types/types";
import { useNavigate } from "react-router";
import useFetch from "../hooks/useFetch";
import UserContext from "./UserContext";
import { usePersistedState } from "../hooks/usePersistedState";
import { errorMessageHandler } from "../utils/errorUtil";
import { useEffect, useState } from "react";

export default function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = usePersistedState({});
    const navigate = useNavigate();
    const { request } = useFetch();
    const [isDarkTheme, setIsDarckTheme] = useState(true);

    useEffect(() => {

        (() => {
            if (user.theme && user.theme === "WHITE") {
                setIsDarckTheme(false);
            };
        })()

    }, [user.theme]);

    function loginHandler(user: User) {

        if (user.isGoogleUser) {
            user.role = "USER";
        };

        // localStorage.setItem("auth", JSON.stringify(user));
        setUser(user);
        navigate("/");
    };

    function updateUserCtx(user: User) {
        setUser((state: User) => ({
            ...state,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            avatarUrl: user.avatarUrl,
            theme: user.theme
        }));
        localStorage.setItem("auth", JSON.stringify(user));
    };

    async function logoutHandler(navigateTo?: string) {
        try {
            await request("/users/logout", "GET", { accessToken: user.accessToken });
        } catch (error) {
            errorMessageHandler(error);
        } finally {
            setUser({});
            localStorage.removeItem("auth");
            setIsDarckTheme(true);

            if (navigateTo && typeof (navigateTo) === "string") {
                navigate(navigateTo);
            } else {
                navigate("/");
            };
        };
    };

    const isAuthenticated = !!user?.accessToken;
    const isAdmin = user.role === "ADMIN";

    const userContextValues: UserCtx = {
        user,
        onLogin: loginHandler,
        onLogout: logoutHandler,
        isAuthenticated,
        isAdmin,
        onUpdateCtxUser: updateUserCtx,
        isDarkTheme,
        async onChangeTheme() {

            if (user.accessToken) {
                setIsDarckTheme((state) => !state);
                updateUserCtx({
                    ...user,
                    theme: user.theme === "DARK" ? "WHITE" : "DARK"
                });
            };


            if (!user.accessToken) {
                setIsDarckTheme(true);
            };

            try {
                await request("/users/theme", "PATCH", { accessToken: user.accessToken }, { theme: user.theme === "DARK" ? "WHITE" : "DARK" });
            } catch (error) {
                errorMessageHandler(error);
            };
        },
    };

    return (
        <UserContext.Provider value={userContextValues}>
            {children}
        </UserContext.Provider>
    );
}