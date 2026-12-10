import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization.split(" ")[1]; //bearer token
    if (!token) {
      return res.status(401).json({ message: "Пользователь не авторизован" });
    }

    const decod = jwt.verify(token, process.env.PRIVATE_KEY);
    req.user = decod;
    next();
  } catch (e) {
    return res.status(401).json({ message: "Пользователь не авторизован" });
  }
};
