import { useContext, useEffect, useMemo, useReducer } from "react";
import { errorMessageHandler } from "../utils/errorUtil";
import type { Config, Method, Options } from "../types/types";
import UserContext from "../contexts/UserContext";
import useFetch from "./useFetch";

type R = {
    id: number,
    userId?: number,
    movieId?: number,
    content?: string,
    createdAt?: string,
    updatedAt?: string,
    user?: {
        email: string,
        firstName: string;
        lastName: string;
    },
    movie?: {
        id: number,
        title: string
    }
}

type Type = "GET_ALL" | "ADD" | "REMOVE"

type Action = {
    type: Type,
    payload: R[],
    recordId?: number
};

function stateReducer(state: R[], action: Action): R[] {
    switch (action.type) {
        case "GET_ALL":
            return action.payload;
        case "ADD":
            return [...state, action.payload[0]];
        case "REMOVE":
            state = state.filter((x) => x.movie?.id !== action.recordId);
            return state
        default:
            return state;
    }
}
export default function useReduceState<T>(url: string, method: Method = "GET", config: Config = {}, initialState: R[], body?: T) {

    const [data, dispatch] = useReducer(stateReducer, initialState);
    const { onLogout } = useContext(UserContext);
    const { BASE_URL } = useFetch();

    const options = useMemo(() => {
        const options: Options = { method }

        if (body) {
            options.headers = {
                "content-type": "application/json"
            };
            options.body = JSON.stringify(body);
        };

        if (config.accessToken) {
            options.headers = {
                ...options.headers,
                "authorization": config.accessToken
            };
        };

        return options
    }, [method, body, config.accessToken]);

    useEffect(() => {
        const controller = new AbortController();

        (async () => {

            options.signal = controller.signal

            try {
                const response = await fetch(`${BASE_URL}/${url}`, options);
                // const response = await fetch(`https://mission-movie.onrender.com/${url}`, options);
                // const response = await fetch(`http://localhost:5000/${url}`, options);

                if (!response.ok) {
                    if (response.status === 401) {
                        onLogout("/login");
                    }
                    return [];
                };

                const result: R[] = await response.json();

                dispatch({
                    type: "GET_ALL",
                    payload: result
                });
            } catch (error) {
                if (errorMessageHandler(error) === "Invalid token") {
                    onLogout("/login")
                }
            };
        })()

        return () => {
            controller.abort();
        }
    }, [url, options, onLogout]);

    return { data, dispatch };
};