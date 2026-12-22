
const express = require("express");
const path = require("path");
const crypto = require("crypto");
const { promisify } = require("util");
const { MongoClient } = require("mongodb");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;

const app = express();

const scryptAsync = promisify(crypto.scrypt);

// ========================================
// CONFIGURATION
// ========================================

const PORT = process.env.PORT || 8000;
const NODE_ENV = process.env.NODE_ENV || "development";

const MONGODB_URI =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";

const DATABASE_NAME =
    process.env.MONGODB_DB || "hungry";

const SESSION_SECRET = process.env.SESSION_SECRET;

const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const client = new MongoClient(MONGODB_URI);

// Start connecting once; both the session store and startup use this promise.
const clientPromise = client.connect();

const KEY_LENGTH = 64;

if (!SESSION_SECRET) {
    throw new Error(
        "SESSION_SECRET is missing. Set it in your environment before starting the server."
    );
}

// Render and other reverse-proxy deployments use HTTPS.
if (NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// ========================================
// MIDDLEWARE
// ========================================

app.use(express.json({ limit: "10kb" }));

app.use(
    session({
        name: "hm.sid",
        secret: SESSION_SECRET,

        store: MongoStore.create({
            clientPromise,
            dbName: DATABASE_NAME,
            collectionName: "sessions",
            ttl: SESSION_MAX_AGE / 1000,
            autoRemove: "native"
        }),

        resave: false,
        saveUninitialized: false,
        rolling: true,

        cookie: {
            httpOnly: true,
            secure: NODE_ENV === "production",
            sameSite: "lax",
            maxAge: SESSION_MAX_AGE,
            path: "/"
        }
    })
);

app.use(express.static(path.join(__dirname, "public")));

// ========================================
// PASSWORD FUNCTIONS
// ========================================

async function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");

    const derivedKey = await scryptAsync(
        password,
        salt,
        KEY_LENGTH
    );

    return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

async function verifyPassword(password, storedPassword) {
    if (typeof storedPassword !== "string") {
        return false;
    }

    // Verify newly stored scrypt passwords.
    if (storedPassword.startsWith("scrypt:")) {
        const parts = storedPassword.split(":");

        if (parts.length !== 3) {
            return false;
        }

        const [, salt, storedHash] = parts;

        if (
            !salt ||
            !/^[a-f0-9]{128}$/i.test(storedHash)
        ) {
            return false;
        }

        const derivedKey = await scryptAsync(
            password,
            salt,
            KEY_LENGTH
        );

        const storedBuffer = Buffer.from(storedHash, "hex");

        return crypto.timingSafeEqual(
            derivedKey,
            storedBuffer
        );
    }

    // Verify passwords created by the old SHA-512 system.
    if (!/^[a-f0-9]{128}$/i.test(storedPassword)) {
        return false;
    }

    const legacyHash = crypto
        .createHash("sha512")
        .update(password)
        .digest("hex");

    const legacyBuffer = Buffer.from(storedPassword, "hex");
    const passwordBuffer = Buffer.from(legacyHash, "hex");

    return crypto.timingSafeEqual(
        legacyBuffer,
        passwordBuffer
    );
}

// ========================================
// INPUT VALIDATION
// ========================================

function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ========================================
// SESSION HELPERS
// ========================================

function regenerateSession(req) {
    return new Promise((resolve, reject) => {
        req.session.regenerate((error) => {
            if (error) {
                return reject(error);
            }

            resolve();
        });
    });
}

function saveSession(req) {
    return new Promise((resolve, reject) => {
        req.session.save((error) => {
            if (error) {
                return reject(error);
            }

            resolve();
        });
    });
}

function requireAuth(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({
            authenticated: false,
            message: "Please log in to continue."
        });
    }

    next();
}

// ========================================
// SIGNUP ROUTE
// ========================================

app.post("/signup", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).send("Invalid signup details");
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!validateEmail(normalizedEmail)) {
            return res.status(400).send("Please enter a valid email");
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).send(
                "Password must be between 8 and 128 characters"
            );
        }

        const usersCollection = client
            .db(DATABASE_NAME)
            .collection("users");

        const hashedPassword = await hashPassword(password);

        await usersCollection.insertOne({
            email: normalizedEmail,
            password: hashedPassword,
            createdAt: new Date()
        });

        return res.status(201).send(
            "Account registered successfully"
        );

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).send(
                "Account is already registered"
            );
        }

        console.error("Signup error:", error.message);

        return res.status(500).send(
            "Unable to register account. Please try again."
        );
    }
});

// ========================================
// LOGIN ROUTE
// ========================================

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).send("Invalid login details");
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!validateEmail(normalizedEmail)) {
            return res.status(401).send(
                "Invalid email or password"
            );
        }

        const usersCollection = client
            .db(DATABASE_NAME)
            .collection("users");

        const user = await usersCollection.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).send(
                "Invalid email or password"
            );
        }

        const passwordMatches = await verifyPassword(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).send(
                "Invalid email or password"
            );
        }

        // Upgrade legacy SHA-512 hashes after successful login.
        if (!user.password.startsWith("scrypt:")) {
            const upgradedPassword = await hashPassword(password);

            await usersCollection.updateOne(
                { _id: user._id },
                {
                    $set: {
                        password: upgradedPassword
                    }
                }
            );
        }

        // Regenerate the session to help prevent session fixation.
        await regenerateSession(req);

        req.session.userId = user._id.toString();
        req.session.email = user.email;

        await saveSession(req);

        return res.status(200).send("Welcome");

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).send(
            "Unable to login. Please try again."
        );
    }
});

// ========================================
// CHECK LOGIN STATUS
// ========================================

app.get("/me", (req, res) => {
    if (!req.session || !req.session.userId) {
        return res.status(200).json({
            authenticated: false
        });
    }

    return res.status(200).json({
        authenticated: true,
        email: req.session.email
    });
});

// ========================================
// LOGOUT ROUTE
// ========================================

app.post("/logout", (req, res, next) => {
    if (!req.session) {
        return res.status(200).send("Logged out successfully");
    }

    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error.message);

            return res.status(500).send(
                "Unable to log out. Please try again."
            );
        }

        res.clearCookie("hm.sid", {
            httpOnly: true,
            secure: NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).send("Logged out successfully");
    });
});

// ========================================
// EXAMPLE PROTECTED ROUTE
// ========================================

// Use requireAuth on routes that should only be accessible
// to logged-in users.

app.get("/account", requireAuth, (req, res) => {
    res.json({
        message: "You are authenticated.",
        email: req.session.email
    });
});

// ========================================
// ERROR HANDLING
// ========================================

app.use((err, req, res, next) => {
    console.error("Server error:", err.message);

    if (res.headersSent) {
        return next(err);
    }

    res.status(400).send("Invalid request");
});

// ========================================
// SERVER STARTUP
// ========================================

async function startServer() {
    try {
        await clientPromise;

        const usersCollection = client
            .db(DATABASE_NAME)
            .collection("users");

        await usersCollection.createIndex(
            { email: 1 },
            { unique: true }
        );

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("MongoDB connected successfully");
            console.log("Session authentication enabled");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);

        await client.close();

        process.exit(1);
    }
}

// ========================================
// GRACEFUL SHUTDOWN
// ========================================

let isShuttingDown = false;

async function shutdown() {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log("Shutting down server...");

    try {
        await client.close();
    } finally {
        process.exit(0);
    }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

startServer();