import mongoose from "mongoose";

const dressSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ["Men", "Women", "Kids"],
        required: true,
        default: "Women"
    }
}, { timestamps: true });

const Dress = mongoose.model("Dress", dressSchema);

export default Dress;