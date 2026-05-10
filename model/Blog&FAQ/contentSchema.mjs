import mongoose from "mongoose";

const blogFaqSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: {
    type: String,
    enum: ["blog", "faq"],
    required: true
  }
}, { timestamps: true });

export default mongoose.model("BlogFaq", blogFaqSchema);
