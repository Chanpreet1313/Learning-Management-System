export const globalMiddleware = (req, res, next) => {

   res.locals.user = req.session.user || null;

   res.locals.success = req.flash("success");

   res.locals.error = req.flash("error");

   res.locals.csrfToken = req.csrfToken();

   next();

};