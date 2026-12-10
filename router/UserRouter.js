import { Router } from "express";
import UserController from "../controllers/UserController.js";
import { authMiddleware } from "../authMiddleware.js";

const userRouter = new Router();
userRouter.get("/users", UserController.getAllUsers);
userRouter.get("/users/:id", authMiddleware, UserController.getUser);
userRouter.post("/users", UserController.create);
userRouter.post("/registration", UserController.registration);
userRouter.get("/users/activate/:link", UserController.activation);
userRouter.post("/login", UserController.login);
userRouter.put("/users/:id", authMiddleware, UserController.update);
userRouter.delete("/users/:id", authMiddleware, UserController.delete);

export { userRouter };
