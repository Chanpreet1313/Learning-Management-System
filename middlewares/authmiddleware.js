// middlewares/authMiddleware.js

export const isAuthenticated = (req, res, next) => {
    console.log("Auth middleware session:", req.session.user);

    if (!req.session.user) {
        return res.redirect("/auth/login");
    }

    next();
};

export const isStudent = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect("/auth/login");
    }

    if (req.session.user.role !== "student") {
        return res.status(403).send("Access Denied");
    }

    next();
};

export const isInstructor = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect("/auth/login");
    }

    if (req.session.user.role !== "instructor") {
        return res.status(403).send("Access Denied");
    }

    next();
};

export const isAdmin = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect("/auth/login");
    }

    if (req.session.user.role !== "admin") {
        return res.status(403).send("Access Denied");
    }

    next();
};