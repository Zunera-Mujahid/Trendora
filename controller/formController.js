import User from '../models/UserSchema.js';
import Contact from '../models/ContactSchema.js';
import Cart from '../models/CartSchema.js'
import Dress from '../models/DressSchema.js'
import upload from "../middleware/multerConfig.js";
import Order from "../models/OrderSchema.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken";

//create user
export const submitRegistration = async (req, res) => {
    try {
        const { fullName, email, password, gender, city, address } = req.body;

        // Check if user already exists 
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render("registeration", { error: "This email is already registered! Please use a different email." });
        }
        //first user automatically becomes admin
        const adminCount = await User.countDocuments({ role: "admin" })
        const userRole = adminCount === 0 ? "admin" : "user";

        //hash password 
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            fullName,
            email,
            password: hashedPassword,
            gender,
            city,
            address,
            role: userRole
        });
        await newUser.save()
        const message = userRole === "admin" ? "Registeration successfull ! You are admin . Please login ." : "Registeration successful! Please login";
        res.redirect(`/login?message=${encodeURIComponent(message)}`);
    }
    catch (error) {
        console.log("Error saving user: ", error.message);
        res.render("registeration", { error: "Something went wrong!" });
    }
};

//create message
export const showMessage = async (req, res) => {
    try {
        const { fullName, email, message } = req.body;
        const newContact = new Contact({ fullName, email, message })
        await newContact.save();
        res.render("message", { user: { fullName, message } });

    }
    catch (error) {
        console.log("Error saving message: ", error.message);
        res.render("contact", { error: "Something went wrong" });
    }

};

//read user
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find();
        res.render("admin/users", { users });
    }
    catch (error) {
        console.log("Error fetching users: ", error.message);
    }
}

//read messages
export const getAllMessages = async (req, res) => {
    try {
        const messages = await Contact.find();
        res.render("admin/messages", { messages });
    }
    catch (error) {
        console.log("Error fetching messages: ", error.message);

    }
}

//show editUser page for update 
export const editUserForm = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        res.render("admin/editUser", { user });
    }
    catch (error) {
        console.log("Error opening user edit page ", error.message)
    }
}

//show editMessage page for update
export const editMessageForm = async (req, res) => {
    try {
        const message = await Contact.findById(req.params.id);
        res.render("admin/editMessage", { message })
    }
    catch (error) {
        console.log("Error opening message edit page ", error.message)
    }
}

//update user
export const updateUser = async (req, res) => {
    try {
        const { fullName, email, gender, city, address } = req.body;
        await User.findByIdAndUpdate(req.params.id, { fullName, email, gender, city, address })
        res.redirect("/admin/users")
    }
    catch (error) {
        console.log("Error updating user ", error.message)
    }
}

//update message
export const updateMessage = async (req, res) => {
    try {
        const { fullName, email, message } = req.body;
        await Contact.findByIdAndUpdate(req.params.id, { fullName, email, message })
    }
    catch (error) {
        console.log("Error updating message ", error.message)
    }
}

//delete user
export const deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.redirect("/admin/users")
    }
    catch (error) {
        console.log("Error deleting user ", error.message)

    }
}

//delete message
export const deleteMessage = async (req, res) => {
    try {
        await Contact.findByIdAndDelete(req.params.id);
        res.redirect("/admin/messages")
    }
    catch (error) {
        console.log("Error deleting message ", error.message)

    }
}

//create item
export const addToCart = async (req, res) => {
    try {
        const { itemName, price, image } = req.body
        const newItem = new Cart({
            userId: req.session.user.id,
            itemName,
            price,
            image
        });
        await newItem.save();
        res.redirect("/cart");
    } catch (error) {
        console.log("Error adding to cart:", error.message);

    }
}

//read items (show all items in cart)
export const getCart = async (req, res) => {
    try {
        const items = await Cart.find({ userId: req.session.user.id });
        res.render("cart", { items });
    }
    catch (error) {
        console.log("Error fetching cart:", error.message);

    }
}

//delete item from cart
export const removeFromCart = async (req, res) => {
    try {
        await Cart.findByIdAndDelete({
            _id: req.params.id,
            userId: req.session.user.id
        });
        res.redirect("/cart");
    }
    catch (error) {
        console.log("Error removing from cart:", error.message);
    }
}

//login page 
export const loginPage = (req, res) => {
    res.render("login");
}

//login user
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        //check email
        const user = await User.findOne({ email });
        if (!user) {
            return res.render("login", { error: "Email not found! Please Register first" });
        }

        //match password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render("login", { error: "Wrong password! Please try again." });
        }

        //create jwt token
        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role || "user"
            },
            "trendora_secret_key",
            { expiresIn: "1d" }
        );

        //Save token in cookie
        res.cookie("token", token, { httpOnly: true });

        //save user in session
        req.session.user = {
            id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role
        };
        res.redirect("/");
    }
    catch (error) {
        console.log("Login error: ", error.message);
        res.redirect("/login?message=Login failed. Try again.");
    }
}

//logout
export const logoutUser = (req, res) => {
    req.session.destroy();
    res.clearCookie("token");

    res.redirect("/login");
}

//show Add Dress to admin
export const addDressForm = async (req, res) => {
    res.render("addDress")
}

//Save new Dress (image+name+price)
export const addDress = async (req, res) => {
    try {
        if (!req.file) {
            return res.render("addDress", { error: "Please select an image" });
        }
        const { name, price, category } = req.body;
        const imagePath = "/uploads/" + req.file.filename;

        const newDress = new Dress({ name, price, image: imagePath, category });
        await newDress.save();

        res.redirect("/gallery");
    } catch (error) {
        console.log("Error adding dress:", error.message);
        res.render("addDress", { error: "Something went wrong!" });
    }
};

//gallery ky liay saare dresses lana
export const getAllDresses = async (req, res) => {
    try {
        const { category } = req.query;
        
        // Agar category filter hai tou filter karo, warna sab dikhao
        const filter = category ? { category } : {};
        const dresses = await Dress.find(filter);
        
        res.render("gallery", { dresses, selectedCategory: category || "All" });
    } catch (error) {
        console.log("Error fetching dresses:", error.message);
    }
};

// Dress delete karna (admin only)
export const deleteDress = async (req, res) => {
    try {
        await Dress.findByIdAndDelete(req.params.id);
        res.redirect("/gallery");
    } catch (error) {
        console.log("Error deleting dress:", error.message);
    }
};


// Place Order — selected cart items se order banana
export const placeOrder = async (req, res) => {
    try {
        const { selectedItems, address, phone } = req.body;

        if (!selectedItems) {
            return res.redirect("/cart");
        }

        // selectedItems ek string ya array ho sakta hai (single/multiple selection)
        const itemIds = Array.isArray(selectedItems) ? selectedItems : [selectedItems];

        // Cart se selected items lao
        const cartItems = await Cart.find({ _id: { $in: itemIds }, userId: req.session.user.id });

        if (cartItems.length === 0) {
            return res.redirect("/cart");
        }

        // Total amount calculate karo
        const totalAmount = cartItems.reduce((sum, item) => sum + item.price, 0);

        // Order banao
        const newOrder = new Order({
            userId: req.session.user.id,
            items: cartItems.map(item => ({
                itemName: item.itemName,
                price: item.price,
                image: item.image
            })),
            totalAmount,
            address,
            phone
        });
        await newOrder.save();

        // Cart se ordered items delete karo
        await Cart.deleteMany({ _id: { $in: itemIds }, userId: req.session.user.id });

        res.redirect("/my-orders");

    } catch (error) {
        console.log("Error placing order:", error.message);
        res.redirect("/cart");
    }
};

// User ke apne orders dikhana
export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.session.user.id }).sort({ createdAt: -1 });
        res.render("myOrders", { orders });
    } catch (error) {
        console.log("Error fetching orders:", error.message);
    }
};

// Admin — saare orders dikhana
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate("userId", "fullName email").sort({ createdAt: -1 });
        res.render("admin/orders", { orders });
    } catch (error) {
        console.log("Error fetching all orders:", error.message);
    }
};

// Admin — order status update karna
export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        await Order.findByIdAndUpdate(req.params.id, { status });
        res.redirect("/admin/orders");
    } catch (error) {
        console.log("Error updating order status:", error.message);
    }
};