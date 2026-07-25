import express from "express"
import {
    submitRegistration,
    showMessage,
    getAllUsers,
    getAllMessages,
    editUserForm,
    editMessageForm,
    updateUser,
    updateMessage,
    deleteUser,
    deleteMessage,
    addToCart,
    getCart,
    removeFromCart,
    loginPage,
    loginUser,
    logoutUser,
    addDressForm,
    addDress,
    getAllDresses,
    deleteDress,
    placeOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus,
    orderConfirmation,
    profilePage,
    updateProfile
} from "../controller/formController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import requireRole from "../middleware/roleMiddleware.js";
import upload from "../middleware/multerConfig.js";
const router = express.Router();

//public routes
router.post('/register', submitRegistration)
router.get('/login', loginPage);
router.post('/login', loginUser);
router.get('/logout', logoutUser);

//protected routes
router.post('/send', authMiddleware, showMessage)
router.get('/cart', authMiddleware, getCart)
router.post('/cart/add', authMiddleware, addToCart)
router.post('/cart/remove/:id', authMiddleware, removeFromCart)

//admin only
router.get('/admin/users', authMiddleware, requireRole("admin"), getAllUsers)
router.get('/admin/users/:id/edit', authMiddleware, requireRole("admin"), editUserForm)
router.post('/admin/users/:id/update', authMiddleware, requireRole("admin"), updateUser)
router.post('/admin/users/:id/delete', authMiddleware, requireRole("admin"), deleteUser)


router.get('/admin/messages', authMiddleware, requireRole("admin"), getAllMessages);
router.get('/admin/messages/:id/edit', authMiddleware, requireRole("admin"), editMessageForm)
router.post('/admin/messages/:id/update', authMiddleware, requireRole("admin"), updateMessage)
router.post('/admin/messages/:id/delete', authMiddleware, requireRole("admin"), deleteMessage);

//gallery
router.get('/gallery', getAllDresses);
router.get('/gallery/add', authMiddleware, requireRole("admin"), addDressForm);
router.post('/gallery/add', authMiddleware, requireRole("admin"), upload.single("image"), addDress)
router.post('/gallery/delete/:id', authMiddleware, requireRole("admin"), deleteDress);


// PROFILE
router.get('/profile', authMiddleware, profilePage);
router.post('/profile/update', authMiddleware, updateProfile);

// ORDERS
router.post('/order/place', authMiddleware, placeOrder);
router.get('/my-orders', authMiddleware, getMyOrders);
router.get('/order-confirmation/:id', authMiddleware, orderConfirmation);
// ADMIN ORDERS
router.get('/admin/orders', authMiddleware, requireRole("admin"), getAllOrders);
router.post('/admin/orders/:id/update', authMiddleware, requireRole("admin"), updateOrderStatus);


export default router;