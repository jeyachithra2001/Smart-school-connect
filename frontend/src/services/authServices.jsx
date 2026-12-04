import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail
} from "firebase/auth";
import { auth } from "./firebase"

//REGISTER USER
export const registerUser = async (email, password) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password)
        const user = userCredential.user;
        const token = await user.getIdToken(true);

        return { success: true, user, token }
    } catch (error) {
        console.error("Register Error: ", error.code, error.message)
        return { success: false, message: error.message }
    }
}

//LOGIN USER 
export const loginUser = async (email, password) => {
    try {
        //FIREBASE LOGIN
        const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
        const user = userCredential.user;

        // Get Firebase ID token
        const token = await user.getIdToken();

        //verify user in mongodb
        const response = await fetch(`${import.meta.env.VITE__API__URL}/auth/verify`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        const data = await response.json()

        //HANDLE BACKEND ERRORS
        if (!response.ok) {
            const error = new Error(
                data.message || "MongoDB user verification failed"
            )
            error.response = {
                status: response.status, data
            }
            throw error
        }

        //STEP 5 : RETURN MONGODB USER
        if (!data.user || !data.user.role) {
        throw new Error("User profile or role is missing in MongoDB")
    }

    return data.user

} catch (error) {
    console.error("Firebase Login Error:", error.code, error.message);

    let message = "Login failed. Please try again.";

    if (error.code === "auth/invalid-credential") {
        message = "Invalid email or password.";
    } else if (error.code === "auth/user-not-found") {
        message = "User account not found.";
    } else if (error.code === "auth/wrong-password") {
        message = "Incorrect password.";
    } else if (error.code === "auth/too-many-requests") {
        message = "Too many attempts. Try again later.";
    } else if (error.code === "auth/invalid-api-key") {
        message = "Firebase API key is incorrect.";
    }

    return {
        success: false,
        message
    };
}
};

//FORGET PASSWORD
export const resetPassword = async (email) => {
    try {
        await sendPasswordResetEmail(auth, email.trim());
        return {
            success: true,
            message: "Password reset email sent successfully."
        };

    } catch (error) {
        console.error("Password Reset Error:", error.code, error.message);

        return {
            success: false,
            message: error.message
        };
    }
};

//LOGOUT
export const logoutUser = async () => {
    try {
        await signOut(auth)
        return { success: true }
    } catch (error) {
        return { success: false, message: error.message }
    }
};

//GET FIREBASE TOKEN
export const getAuthToken = async () => {
    const user = auth.currentUser
    if (!user) {
        throw new Error("User is not logged in")
    }
    return await user.getIdToken()
}