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
        // Auto login after registration
        const token = jwt.sign(
            { id: newUser._id, email: newUser.email, role: userRole },
            "trendora_secret_key",
            { expiresIn: "1d" }
        );
        res.cookie("token", token, { httpOnly: true });
        req.session.user = {
            id: newUser._id,
            fullName: newUser.fullName,
            email: newUser.email,
            role: userRole
        };
        req.flash("success", userRole === "admin" ? "Welcome Admin! Registration successful." : "Welcome to Trendora! Registration successful.");
        res.redirect("/");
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
        req.flash("success", "User updated successfully!");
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
        await Contact.findByIdAndUpdate(req.params.id, { fullName, email, message });
        req.flash("success", "Message updated successfully!");
        res.redirect("/admin/messages");
    }
    catch (error) {
        console.log("Error updating message ", error.message)
    }
}

//delete user
export const deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        req.flash("success", "User deleted successfully!");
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
        req.flash("success", "Message deleted successfully!");
        res.redirect("/admin/messages")
    }
    catch (error) {
        console.log("Error deleting message ", error.message)

    }
}

//create item
export const addToCart = async (req, res) => {
    try {
        const { itemName, price, image, size, color } = req.body
        const newItem = new Cart({
            userId: req.session.user.id,
            itemName,
            price,
            image,
            size: size || "",
            color: color || ""
        });
        await newItem.save();
        req.flash("success", "Item added to cart!");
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
        req.flash("success", "Item removed from cart!");
        res.redirect("/cart");
    }
    catch (error) {
        console.log("Error removing from cart:", error.message);
    }
}

//login page 
export const loginPage = (req, res) => {
    res.render("login", { query: req.query });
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
        const { name, price, category, colors } = req.body;
        const sizes = req.body.sizes ? (Array.isArray(req.body.sizes) ? req.body.sizes : [req.body.sizes]) : [];
        const colorArray = colors ? colors.split(",").map(c => c.trim()).filter(c => c) : [];
        const imagePath = "/uploads/" + req.file.filename;

        const newDress = new Dress({
            name,
            price,
            image: imagePath,
            category,
            sizes,
            colors: colorArray
        }); await newDress.save();
        req.flash("success", "New dress added to gallery!");
        res.redirect("/gallery");
    } catch (error) {
        console.log("Error adding dress:", error.message);
        res.render("addDress", { error: "Something went wrong!" });
    }
};

//gallery ky liay saare dresses lana
export const getAllDresses = async (req, res) => {
    try {
        const { category, minPrice, maxPrice, search } = req.query;
        // Category filter
        const filter = category ? { category } : {};
        // Price filter
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = Number(minPrice);
            if (maxPrice) filter.price.$lte = Number(maxPrice);
        }

        // Search filter
        if (search) filter.name = { $regex: search, $options: "i" };

        const dresses = await Dress.find(filter);

        res.render("gallery", {
            dresses,
            selectedCategory: category || "All",
            minPrice: minPrice || "",
            maxPrice: maxPrice || "",
            search: search || ""
        });
    } catch (error) {
        console.log("Error fetching dresses:", error.message);
    }
};

// Delete dress (admin only)
export const deleteDress = async (req, res) => {
    try {
        await Dress.findByIdAndDelete(req.params.id);
        req.flash("success", "Dress deleted successfully!");
        res.redirect("/gallery");
    } catch (error) {
        console.log("Error deleting dress:", error.message);
    }
};


// Place Order 
export const placeOrder = async (req, res) => {
    try {
        const { selectedItems, address, phone } = req.body;

        if (!selectedItems) {
            req.flash("error", "Please select at least one item!");
            return res.redirect("/cart");
        }

        const itemIds = Array.isArray(selectedItems) ? selectedItems : [selectedItems];
        const cartItems = await Cart.find({ _id: { $in: itemIds }, userId: req.session.user.id });
        if (cartItems.length === 0) {
            req.flash("error", "No items found!");
            return res.redirect("/cart");
        }

        const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);
        const deliveryCharges = 150;
        const totalAmount = subtotal + deliveryCharges;

        const newOrder = new Order({
            userId: req.session.user.id,
            items: cartItems.map(item => ({
                itemName: item.itemName,
                price: item.price,
                image: item.image,
                  size: item.size || "",
    color: item.color || ""
            })),
            subtotal,
            deliveryCharges,
            totalAmount,
            address,
            phone,
            paymentMethod: "Cash on Delivery"
        });

        await newOrder.save();
        await Cart.deleteMany({ _id: { $in: itemIds }, userId: req.session.user.id });

        req.flash("success", "Order placed successfully!");
        res.redirect(`/order-confirmation/${newOrder._id}`);

    } catch (error) {
        console.log("Error placing order:", error.message);
        req.flash("error", "Something went wrong!");
        res.redirect("/cart");
    }
};

//order of a user
export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.session.user.id }).sort({ createdAt: -1 });
        res.render("myOrders", { orders });
    } catch (error) {
        console.log("Error fetching orders:", error.message);
    }
};

// Admin — show all orders
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate("userId", "fullName email").sort({ createdAt: -1 });
        res.render("admin/orders", { orders });
    } catch (error) {
        console.log("Error fetching all orders:", error.message);
    }
};

// Admin — update order status
export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        await Order.findByIdAndUpdate(req.params.id, { status });
        req.flash("success", "Order status updated!");
        res.redirect("/admin/orders");
    } catch (error) {
        console.log("Error updating order status:", error.message);
    }
};
// Order confirmation page
export const orderConfirmation = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.redirect("/my-orders");
        res.render("orderConfirmation", { order });
    } catch (error) {
        console.log("Error:", error.message);
        res.redirect("/my-orders");
    }
};

// show profile page 
export const profilePage = async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id);
        res.render("profile", { userProfile: user });
    } catch (error) {
        console.log("Error fetching profile:", error.message);
    }
};

// update profile(user only)
export const updateProfile = async (req, res) => {
    try {
        const { fullName, city, address, phone } = req.body;
        await User.findByIdAndUpdate(req.session.user.id, { fullName, city, address });

        // Session update karo
        req.session.user.fullName = fullName;

        req.flash("success", "Profile updated successfully!");
        res.redirect("/profile");
    } catch (error) {
        console.log("Error updating profile:", error.message);
        req.flash("flashError", "Something went wrong!");
        res.redirect("/profile");
    }
};