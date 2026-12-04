const admin = require("../config/firebaseAdmin"); 

const verifyToken = async (req, res, next) => {
    try {
        // Get authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is missing"
            });
        }

        // Extract token
        const token = authHeader.split(" ")[1];

        // Verify Firebase token
        const decodedToken = await admin.auth().verifyIdToken(token);

        // Store authenticated user details
        req.firebaseUser = decodedToken;

        next();

    } catch (error) {
        console.error("Auth Middleware Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token"
        });
    }
};

module.exports = verifyToken;