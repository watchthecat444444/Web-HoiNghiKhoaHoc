const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    avatar: { type: String, trim: true },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/.+\@.+\..+/, "Email không hợp lệ"],
    },
    phone: { type: String, trim: true },
    organization: { type: String, trim: true },
    field: { type: String, trim: true },
    expertise: [{ type: String, trim: true }],
    bio: { type: String, trim: true },
    googleId: {
      type: String,
      index: true,
      sparse: true,
    },
    resetPasswordToken: { type: String, index: true },
    resetPasswordExpires: { type: Date },
    role: { type: String, default: "author" },
    createdAt: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false, index: true },
  },
  { versionKey: false }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("User", UserSchema);
