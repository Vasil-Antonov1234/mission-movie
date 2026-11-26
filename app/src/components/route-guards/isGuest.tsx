import { useContext } from "react";
import UserContext from "../../contexts/UserContext";
import { Navigate, Outlet } from "react-router";

export default function IsGuest() {
    const { isAuthenticated, onChangeTheme } = useContext(UserContext);

    if (!isAuthenticated) {
        onChangeTheme();
        return <Navigate to="/login" />;
    };

    return <Outlet />;
};