const mongoose = require("mongoose");

const NewsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, index: true },
    summary: { type: String, trim: true },
    // Legacy plain content
    content: { type: String },
    // Structured blocks allow interleaving text and images
    blocks: [
      new mongoose.Schema(
        {
          type: { type: String, enum: ["text", "image"], required: true },
          text: { type: String },
          url: { type: String, trim: true },
          caption: { type: String, trim: true },
        },
        { _id: false, versionKey: false }
      ),
    ],
    cover: { type: String, trim: true },
    status: {
      type: String,
      enum: ["draft", "pending_review", "revision_requested", "published"],
      default: "draft",
      index: true,
    },
    // Ghi chú yêu cầu sửa từ Admin/Ban tổ chức gửi lại cho Ban thư ký
    reviewNote: { type: String, trim: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    authorName: { type: String },
    publishedAt: { type: Date, index: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    deleted: { type: Boolean, default: false, index: true },
  },
  { versionKey: false }
);

NewsSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  if (!this.slug && this.title) {
    this.slug = String(this.title)
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }
  next();
});

module.exports = mongoose.model("News", NewsSchema);
