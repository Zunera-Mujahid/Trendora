import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    items: [
    {
        itemName: String,
        price: Number,
        image: String,
        size: String,
        color: String
    }
],
    subtotal: {
        type: Number,
        required: true
    },
    deliveryCharges: {
        type: Number,
        default: 150
    },
    totalAmount: {
        type: Number,
        required: true
    },
    paymentMethod: {
        type: String,
        default: "Cash on Delivery"
    },
    address: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Pending", "Confirmed", "Dispatched", "Delivered"],
        default: "Pending"
    }
}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);

export default Order;