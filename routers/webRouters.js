import express from "express";
import { homePage, aboutPage, contactPage, registerationPage } from "../controller/webController.js"
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route — koi bhi register kar sake
router.get('/registeration', registerationPage);

// Protected routes — login zaroori hai
router.get('/', authMiddleware, homePage);
router.get('/about', authMiddleware, aboutPage);
router.get('/contact', authMiddleware, contactPage);

export default router;