import User from "../model/user.js";
import Student from "../model/student.js";

export async function getStudentDash(req, res) {
    try {
        const user = req.session.user;
        if (!user.id) {
            req.flash("error", "Please log in again");
            return res.redirect("/auth/login");
        }
        const student = await User.findByPk(user.id);
        if (!student) {
            req.flash("error", "Student not found");
            return res.redirect("/auth/login");
        }
        const stats = {
            enrolledCourses: 0,
            lessonsCompleted: 0,
            assignmentsDone: 0,
            avgQuizScore: 0,
            certificatesEarned: 0,
            newCoursesThisMonth: 0,
            lessonsThisWeek: 0,
            assignmentsThisWeek: 0,
            quizScoreImprovement: 0
        };
        const progress = {
            overallPercent: 0,
            aheadOfPercent: 0,
            timeSpent: "0h 0m",
            lessonsWatched: 0,
            quizzesTaken: 0,
            streakDays: 0
        };
        const continueLearning = [];
        const upcomingAssignments = [];
        const recentActivity = [];
        const recommendedCourses = [];
        const unreadNotifications = 0;
        const calendar = {
            monthLabel: "June 2026",
            prevMonthParam: "2026-05",
            nextMonthParam: "2026-07",
            startOffset: 0,
            days: Array.from({ length: 30 }).map((_, i) => ({
                date: i + 1,
                isToday: false,
                hasEvent: false,
                isOutside: false
            }))
        };
        return res.render("student/studentDashboard", {
            student,
            stats,
            progress,
            continueLearning,
            upcomingAssignments,
            recentActivity,
            recommendedCourses,
            calendar,
            unreadNotifications,
            messages: req.flash()
        });
    } catch (error) {
        console.error(error);
        req.flash("error", "Server error");
        return res.redirect("/auth/login");
    }
}