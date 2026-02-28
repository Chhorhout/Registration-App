const express = require("express");
const { engine } = require("express-handlebars");
const path = require("path");
const fs = require("fs");
const multiparty = require("multiparty");

const app = express();
const PORT = process.env.PORT || 3000;

// Handlebars config
const hbs = engine({
  extname: ".hbs",
  defaultLayout: "main",
  layoutsDir: path.join(__dirname, "views/layouts"),
});

app.engine("hbs", hbs);
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

// Serve static files (including uploaded images)
app.use(express.static(path.join(__dirname, "public")));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Part 1: Registration Form (GET /register)
app.get("/register", (req, res) => {
  res.render("register");
});

// Part 2: Backend Logic (POST /register)
app.post("/register", (req, res) => {
  // 1. Initialize multiparty form
  const form = new multiparty.Form();

  // 2. Parse the request
  form.parse(req, (err, fields, files) => {
    if (err) {
      return res.status(400).send("Error parsing form: " + err.message);
    }

    // Extract field values (multiparty returns arrays)
    const fullName = fields.fullName ? fields.fullName[0] : "";
    const email = fields.email ? fields.email[0] : "";
    const courseTrack = fields.courseTrack ? fields.courseTrack[0] : "";

    // 3. Validation: Check if user uploaded a file
    const profilePic = files.profilePicture && files.profilePicture[0];
    if (!profilePic || !profilePic.path) {
      return res.status(400).send("Please upload a profile picture.");
    }

    // (Optional) Check if file is an image
    const allowedTypes = [".jpg", ".jpeg", ".png"];
    const ext = path.extname(profilePic.originalFilename || "").toLowerCase();
    if (!allowedTypes.includes(ext)) {
      return res.status(400).send("Please upload a valid image (.jpg, .jpeg, .png).");
    }

    // 4. File Handling: Copy file to ./public/uploads (copyFile works across drives; rename does not)
    const newFilename = `${Date.now()}-${profilePic.originalFilename || "image" + ext}`;
    const destPath = path.join(uploadsDir, newFilename);

    fs.copyFile(profilePic.path, destPath, (copyErr) => {
      if (copyErr) {
        return res.status(500).send("Error saving file: " + copyErr.message);
      }
      // Remove temp file (optional, cleans up)
      fs.unlink(profilePic.path, () => {});

      // Log registration data to terminal
      const imagePath = `/uploads/${newFilename}`;
      console.log("\n--- New Registration ---");
      console.log("Full Name:", fullName);
      console.log("Email:", email);
      console.log("Course Track:", courseTrack);
      console.log("Profile Picture:", imagePath);
      console.log("------------------------\n");

      // 5. Response: Render profile.hbs with user data
      res.render("profile", {
        fullName,
        email,
        courseTrack,
        imagePath,
      });
    });
  });
});

app.get("/", (req, res) => {
  res.redirect("/register");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
