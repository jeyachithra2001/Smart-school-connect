const { initializeApp, cert, getApps } = require("firebase-admin/app"); 
const { getAuth } = require("firebase-admin/auth");

// Read Firebase credentials from environment variable
const serviceAccount = JSON.parse(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY
);

// Handle private key newlines
serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");

// Initialize Firebase Admin
const app = getApps().length
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount)
    });

// Export authentication
const admin = {
    auth: () => getAuth(app)
};

module.exports = admin;