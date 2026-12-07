import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ["room", "desk"], required: true },
    capacity: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export default mongoose.model("Resource", resourceSchema);
