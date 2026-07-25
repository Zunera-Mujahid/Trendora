import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    itemName: {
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
    size: {
        type: String,
        default: ""
    },
    color: {
        type: String,
        default: ""
    }
}, { timestamps: true });

const Cart = mongoose.model("Cart", cartSchema);

export default Cart;