const { Router } = require("express");
const passport = require("passport");
const pool = require("../config/pool");
const bcrypt = require("bcryptjs");
const { isAuth, isAdmin } = require("./authMiddleware");

const router = Router();

router.post("/signup", async (req, res, next) => {
  try {
    const isAdmin = req.body.admin ? true : false;
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    await pool.query(
      "INSERT INTO users (username, password, admin) VALUES ($1, $2, $3)",
      [req.body.username, hashedPassword, isAdmin]
    );
    res.redirect("/login");
  } catch (err) {
    return next(err);
  }
});

router.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/login",
  })
);

router.get("/auth-route", isAuth, (req, res, next) => {
  res.send("You are authenticated");
});

router.get("/admin-route", isAdmin, (req, res, next) => {
  res.send("You are an admin!!!");
});

router.get("/", (req, res) => {
  res.render("index");
});
router.get("/login", (req, res) => res.render("login"));
router.get("/signup", (req, res) => res.render("signup"));

router.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
});

module.exports = router;
