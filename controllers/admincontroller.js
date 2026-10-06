import User from "../model/user.js";
import Admin from "../model/admin.js";
import Student from "../model/student.js";
import Instructor from "../model/instructor.js";
import { sendApprovalMail } from "../config/mail.js";
import { sendRejectionMail } from "../config/mail.js";
import { Op, fn, col, literal } from "sequelize";
import Course from "../model/course.js";

export async function getAdminDash(req, res) {
    try {

        const user = req.session.user;

        if (!user) {
            return res.redirect("/auth/login");
        }

        if (user.role !== "admin") {
            return res.status(403).send("Access Denied");
        }

        const totalUsers = await User.count();

        const totalStudents = await User.count({
            where: {
                role: "student"
            }
        });

        const totalInstructors = await User.count({
            where: {
                role: "instructor"
            }
        });

        const totalAdmins = await User.count({
            where: {
                role: "admin"
            }
        });

        const pendingInstructors = await User.findAll({
            where: {
                role: "instructor",
                status: "pending"
            }
        });

        const recentUsers = await User.findAll({
            order: [["createdAt", "DESC"]],
            limit: 10
        });

        const pendingRequests = pendingInstructors;

        res.render("Admin/admindashboard", {

            user,

            // Required by sidebar
            page: "dashboard",

            // Required by notification section
            pendingCount: pendingInstructors.length,

            // Required by topbar
            admin: {
                name: user.fullName,
                email: user.email,
                role: user.role
            },

            // Required by stat cards
            stats: {
                totalUsers,
                totalStudents,
                totalInstructors,
                totalAdmins,
                totalCourses: 0,
                totalEnrollments: 0,
                totalReviews: 0,
                totalRevenue: 0,
                userGrowth: 0,
                courseGrowth: 0,
                enrollmentGrowth: 0,
                reviewGrowth: 0,
                revenueGrowth: 0
            },

            // Required by charts
            chartPeriod: "this_month",

            chartData: {
                labels: [],
                enrollments: [],
                revenue: []
            },

            // Required by course section
            topCourses: [],

            // Required by category section
            categoryDistribution: [],

            // Required by system section
            systemInfo: {
                storagePercent: 0,
                storageUsed: "0 GB",
                storageTotal: "0 GB",
                activeUsers: totalUsers,
                serverStatus: "Online",
                lastBackup: "N/A",
                uptime: "N/A"
            },

            // Required by activity section
            recentActivities: [],

            recentUsers,
            pendingRequests,
            pendingInstructors
        });

    } catch (error) {

        console.log(error);
        res.status(500).send("Server Error");

    }
}

export async function getPendingInstructors(req, res) {
    try {

        const user = req.session.user;
        const specializations = [];

        if (!user) {
            return res.redirect("/auth/login");
        }

        if (user.role !== "admin") {
            return res.status(403).send("Access Denied");
        }

        const instructors = await User.findAll({
            where: {
                Role: "instructor",
                Status: "pending"
            },
            order: [["CreatedAt", "DESC"]]
        });

        const stats = {
            pending: instructors.length
        };

        const filters = {
            search: req.query.search || ""
        };

        const pagination = {
            currentPage: 1,
            totalPages: 1,
            total: instructors.length,
            from: instructors.length > 0 ? 1 : 0,
            to: instructors.length
        };

        res.render("Admin/pendingApproval", {
            admin: {
                name: user.fullName,
                email: user.email,
                role: user.role
            },
            user,
            instructors,
            stats,
            filters,
            specializations,
            pagination,
            page: "instructors",
            csrfToken: req.csrfToken()
        });

    } catch (error) {

        console.log(error);
        res.status(500).send("Server Error");

    }
}

export async function approveInstructor(req, res) {
    console.log("Approve Instructor Called");
    try {

        const { UserId } = req.params;

        const instructor = await User.findByPk(UserId);

        if (!instructor) {
            req.flash("error", "Instructor not found");
            return res.redirect("/admin/instructors/pending");
        }

        await instructor.update({
            Status: "approved"
        });

        await sendApprovalMail(
            instructor.Email,
            instructor.FullName
        );

        req.flash("success", "Instructor approved successfully");

        return res.redirect("/admin/pending");

    } catch (error) {
        console.error(error);

        req.flash("error", "Failed to approve instructor");

        return res.redirect("/admin/instructors/pending");
    }
};

export async function rejectInstructor(req, res) {
    try {
        const { UserID } = req.params;
        const instructor = await User.findByPk(UserID);
        if (!instructor) {
            req.flash("Error", "Instructor not found");
            return res.redirect("/admin/instructors/pending");
        }
        await instructor.update({
            status: "rejected"
        });
        await sendRejectionMail(
            instructor.email,
            instructor.name
        );
        req.flash("success", "Instructor rejected successfully");
        return res.redirect("/admin/instructors/pending");

    } catch (error) {
        console.error(error);
        req.flash("error", "Failed to reject instructor");
        return res.redirect("/admin/instructors/pending");
    }
}

export async function getUserInfo(req, res) {
    try {

        const page = parseInt(req.query.page) || 1;
        const perPage = 10;

        const activeTab = req.query.tab || "all";

        const search = req.query.search || "";
        const role = req.query.role || "";
        const status = req.query.status || "";

        const whereClause = {};

        if (search) {
            whereClause[Op.or] = [
                {
                    FullName: {
                        [Op.like]: `%${search}%`
                    }
                },
                {
                    Email: {
                        [Op.like]: `%${search}%`
                    }
                }
            ];
        }

        if (role) {
            whereClause.Role = role;
        }

        if (status) {
            whereClause.Status = status;
        }

        if (activeTab !== "all") {
            whereClause.Role = activeTab;
        }

        const totalUsersCount = await User.count();

        const totalStudents = await User.count({
            where: { Role: "student" }
        });

        const totalInstructors = await User.count({
            where: { Role: "instructor" }
        });

        const totalAdmins = await User.count({
            where: { Role: "admin" }
        });

        const blockedUsers = await User.count({
            where: { Status: "blocked" }
        });

        const totalUsers = await User.count({
            where: whereClause
        });

        const totalPages = Math.ceil(totalUsers / perPage);

        const usersData = await User.findAll({
            where: whereClause,
            offset: (page - 1) * perPage,
            limit: perPage,
            order: [["CreatedAt", "DESC"]]
        });

        const users = usersData.map(user => {

            const fullName = user.FullName || "";

            const initials = fullName
                .split(" ")
                .map(word => word[0])
                .join("")
                .substring(0, 2)
                .toUpperCase();

            const joinedDate = new Date(user.CreatedAt);

            let lastLoginFormatted = null;
            let lastLoginAgo = null;

            if (user.LastLogin) {
                lastLoginFormatted =
                    new Date(user.LastLogin).toLocaleString();

                const diffMs =
                    Date.now() - new Date(user.LastLogin);

                const diffHours =
                    Math.floor(diffMs / (1000 * 60 * 60));

                if (diffHours < 24) {
                    lastLoginAgo = `${diffHours}h ago`;
                } else {
                    lastLoginAgo =
                        `${Math.floor(diffHours / 24)}d ago`;
                }
            }

            return {
                _id: user.UserID,

                name: fullName,

                email: user.Email,

                role: user.Role,

                status: user.Status,

                initials,

                lastLogin: user.LastLogin,

                lastLoginFormatted,

                lastLoginAgo,

                isOnline: false,

                joinedFormatted:
                    joinedDate.toLocaleDateString()
            };
        });

        const adminUser = {
            name: req.session.user.fullName,
            initials: req.session.user.fullName
                .split(" ")
                .map(x => x[0])
                .join("")
                .substring(0, 2)
                .toUpperCase(),
            notificationCount: 0
        };

        res.render("admin/userInfo", {

            adminUser,

            activeTab,

            users,

            currentPage: page,

            perPage,

            totalUsers,

            totalPages,

            filters: {
                search,
                role,
                status
            },

            stats: {
                totalUsers: totalUsersCount,
                totalStudents,
                totalInstructors,
                totalAdmins,
                blockedUsers,

                totalUsersChange: 0,
                totalUsersChangeType: "up",

                studentsChange: 0,
                studentsChangeType: "up",

                instructorsChange: 0,
                instructorsChangeType: "up",

                blockedChange: 0,
                blockedChangeType: "down"
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
};

export const getAllCourses = async (req, res) => {
    try {
        const admin = req.session.user;

        console.log("Admin User:", admin);

        // Admin authentication
        if (!admin || admin.role?.toLowerCase() !== "admin") {
            return res.redirect("/auth/login");
        }

        // Search and filter
        const search = req.query.search || "";
        const status = req.query.status || "all";

        // Pagination
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = 10;
        const offset = (page - 1) * limit;

        // WHERE condition
        const whereCondition = {};

        if (search.trim()) {
            whereCondition.Title = {
                [Op.like]: `%${search.trim()}%`
            };
        }

        if (status !== "all") {
            whereCondition.Status = status;
        }

        // Get courses
        const { count, rows: courses } =
            await Course.findAndCountAll({

                where: whereCondition,

                include: [
                    {
                        model: User,
                        as: "instructor",
                        attributes: [
                            "UserID",
                            "FullName",
                            "Email"
                        ],
                        required: false
                    }
                ],

                limit,
                offset,

                order: [
                    ["CourseID", "DESC"]
                ],

                distinct: true
            });

        // Course statistics
        const [
            totalCourses,
            publishedCourses,
            pendingCourses,
            draftCourses,
            rejectedCourses
        ] = await Promise.all([

            Course.count(),

            Course.count({
                where: {
                    Status: "Published"
                }
            }),

            Course.count({
                where: {
                    Status: "Pending"
                }
            }),

            Course.count({
                where: {
                    Status: "Draft"
                }
            }),

            Course.count({
                where: {
                    Status: "Rejected"
                }
            })

        ]);

        // Pagination
        const totalPages = Math.ceil(count / limit);

        const pagination = {
            currentPage: page,
            totalPages,
            totalRecords: count,
            limit
        };

        // Render page
        return res.render("Admin/allCourses", {

            title: "All Courses",

            admin,

            courses,

            stats: {
                totalCourses,
                publishedCourses,
                pendingCourses,
                draftCourses,
                rejectedCourses
            },

            filters: {
                search,
                status
            },
            pagination,

            app: {
                name: "LMS"
            },

            statusOptions: [
                "Draft",
                "Pending",
                "Published",
                "Rejected",
                "Archived"
            ],

            // Used by your EJS
            totalCount: count
        });

    } catch (error) {

        console.error("Error fetching all courses:", error);

        return res.status(500).send(`
            <h1>500 - Internal Server Error</h1>
            <pre>${error.stack}</pre>
        `);
    }
};