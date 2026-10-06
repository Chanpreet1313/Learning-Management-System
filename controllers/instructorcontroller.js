import User from "../model/user.js";
import Instructor from "../model/instructor.js";
import Course from "../model/course.js";

export async function getInstructorDash(req, res) {
  try {

    if (!req.session.user) {
      req.flash("error", "Please login first");
      return res.redirect("/auth/login");
    }

    const user = req.session.user;


    if (user.role !== "instructor") {
      req.flash("error", "Access denied");
      return res.redirect("/");
    }
    const unreadNotifications = 0;
    const stats = {
      totalCourses: 0,
      newCoursesThisMonth: 0,
      totalStudents: 0,
      totalEnrollments: 0,
      enrollmentsGrowthPercent: 0,
      totalRevenue: 0,
      revenueGrowthPercent: 0,
      avgRating: 0
    };
    const earningsPeriods = [
      {
        label: "Last 7 Days",
        value: "7days",
        isDefault: true
      },
      {
        label: "Last 30 Days",
        value: "30days",
        isDefault: false
      },
      {
        label: "Last 90 Days",
        value: "90days",
        isDefault: false
      },
      {
        label: "This Year",
        value: "year",
        isDefault: false
      }
    ];
    const earnings = {
      currentPeriodTotal: 0,
      growthPercent: 0,
      chartData: []
    };
    const myCourses = [];
    const recentEnrollments = [];
    const engagement = {
      total: 0,

      segments: [
        {
          label: "Active",
          percent: 0,
          count: 0,
          color: "#4CAF50"
        },
        {
          label: "Completed",
          percent: 0,
          count: 0,
          color: "#2196F3"
        },
        {
          label: "Dropped",
          percent: 0,
          count: 0,
          color: "#F44336"
        }
      ]
    };
    const recentReviews = [];
    const todos = [
      {
        id: 1,
        title: "Create first course",
        completed: false
      },
      {
        id: 2,
        title: "Upload course thumbnail",
        completed: false
      },
      {
        id: 3,
        title: "Update profile",
        completed: true
      }
    ];
    return res.render("Instructor/instructorDashboard", {
      title: "Instructor Dashboard",
      instructor: {
        firstName: user?.name || "Instructor",
        fullName: user?.name || "Instructor",
        role: user?.role || "Instructor"
      },
      unreadNotifications,
      stats,
      earningsPeriods,
      earnings,
      myCourses,
      recentEnrollments,
      engagement,
      recentReviews,
      todos,
      messages: req.flash()
    });

  } catch (error) {
    console.log(error);
    req.flash("error", "Something went wrong");
    return res.redirect("/auth/login");
  }
}

export async function addContent(req, res) {
  try {

    const instructor = await User.findByPk(req.session.user.id);

    if (!instructor) {
      return res.status(404).send("Instructor not found");
    }

    res.render("instructor/addCourse", {
      page: "add-course",
      csrfToken: req.csrfToken(),

      instructor: {
        name: instructor.FullName,
        email: instructor.Email,
        role: "Instructor",
        initials: instructor.FullName
          .split(" ")
          .map(word => word[0])
          .join("")
          .substring(0, 2)
          .toUpperCase()
      },

      categories: [], // no categories table yet

      course: {},

      flashMessages: []
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
}

export async function postContent(req, res) {
  console.log("BODY:", req.body);
  console.log("CSRF:", req.body._csrf);
  try {
    const {
      title,
      shortDescription,
      description,
      category,
      level,
      language,
      price,
      durationHours,
      durationMinutes,
      visibility,
      allowEnrollments,
      featured,
      completionCertificate,
      action
    } = req.body;

    const instructorId = req.session.user.id;

    const totalDuration =
      (parseInt(durationHours) || 0) * 60 +
      (parseInt(durationMinutes) || 0);

    const status = action === "publish"
      ? "Published"
      : "Draft";

    const course = await Course.create({
      Title: title,
      Subtitle: shortDescription,
      Description: description,
      Category: category,
      Level: level,
      Language: language,
      Price: price || 0,
      Duration: totalDuration,
      Visibility: visibility || "Draft",
      AllowEnrollments: !!allowEnrollments,
      Featured: !!featured,
      CompletionCertificate: !!completionCertificate,
      InstructorID: instructorId,
      Status: status
    });

    console.log("Course Created:", course.toJSON());

    if (action === "draft") {
      req.flash("success_title", "Draft Saved!");
      req.flash("success_message", `"${title}" has been saved as a draft.`);
      return res.redirect("/instructor/drafts");
    }

    req.flash("success_title", "Course Published!");
    req.flash("success_message", `"${title}" is now live and visible to students.`);
    console.log("SESSION USER =", req.session.user);
    const categories = [];
    return res.render("instructor/addCourse", {
      page: "add-course",

      instructor: {
        name: req.session.user.fullName,
        email: req.session.user.email,
        role: req.session.user.role,
        initials: req.session.user.fullName
          .split(" ")
          .map(w => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      },

      _c: {},
      categories,

      flashMessages: [{
        type: "success",
        title: req.flash("success_title")[0],
        message: req.flash("success_message")[0]
      }]
    });

  } catch (error) {
    console.error("Course Creation Error:", error);

    const categories = [];
    return res.render("instructor/addCourse", {
      page: "add-course",
      instructor: req.session.user,
      categories,
      course: {},
      flashMessages: [{
        type: "error",
        title: "Something went wrong",
        message: "Could not save the course. Please try again."
      }]
    });
  }
}