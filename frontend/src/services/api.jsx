import axios from "axios";
import { auth } from "./firebase"

const api = axios.create({
    baseURL: import.meta.env.VITE__API__URL,
    headers: {
        "Content-Type": "application/json"
    }
}) 

//AUTOMATICALLY ATTATCH FIREBASE TOKEN
api.interceptors.request.use(async (config) => {
    await auth.authStateReady()
    const currentUser = auth.currentUser

    if (currentUser) {
        const token = await currentUser.getIdToken()
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
},
    (error) => Promise.reject(error)
)

export default api