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
    },
    sizes: {
        type: [String],
        enum: ["XS", "S", "M", "L", "XL", "XXL"],
        default: []
    },
    colors: {
        type: [String],
        default: []
    }
}, { timestamps: true });

const Dress = mongoose.model("Dress", dressSchema);

export default Dress;