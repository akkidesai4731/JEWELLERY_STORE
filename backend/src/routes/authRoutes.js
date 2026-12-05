import { Router } from "express";

import { login, registerCustomer } from "../controllers/authController.js";

const router = Router();

router.post("/login", login);

router.post("/register", registerCustomer);

export default router;
