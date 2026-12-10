import dotenv from "dotenv";
dotenv.config();
import { User } from "../models.js";
import path from "path";
import { v4 } from "uuid";
import { fileURLToPath } from "url";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import MailService from "../MailService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getToken = (id, email, role) => {
  return jwt.sign({ id, email, role }, process.env.PRIVATE_KEY, {
    expiresIn: "12h",
  });
};
class UserController {
  async registration(req, res, next) {
    console.log(req.body);
    const photo = req.files?.photo;
    let avatar = null;
    if (photo) {
      const photoName = v4() + photo.name;
      await photo.mv(path.join(__dirname, "..", "uploads", photoName));
      avatar = "/uploads/" + photoName;
    }
    const { first_name, last_name, email, password } = req.body;
    if (!first_name || !last_name || !email || !password) {
      const e = new Error(
        "Поля first_name, last_name, email, password - обязательны для заполнения",
      );
      e.status = 400;
      return next(e);
    }

    const visiter = await User.findOne({ where: { email: email } });
    if (visiter) {
      const e = new Error("Пользователь с таким email уже зарегистрирован");
      e.status = 409;
      return next(e);
    }

    const activationLink = v4();
    const hashedPass = await bcrypt.hash(password, 3);

    const newUser = {
      first_name: first_name,
      last_name: last_name,
      password: hashedPass,
      email: email,
      role: "USER",
      activationLink: activationLink,
      activated: false,
      avatar,
    };

    const user = await User.create(newUser);

    await MailService.sendActivationLink(
      user.email,
      `http://${process.env.HOST}:${process.env.PORT}/api/users/activate/${user.activationLink}`,
    );
    const token = getToken(user.id, user.email, user.role);
    res.status(201).json(token);
  }

  async activation(req, res) {
    const user = await User.findOne({
      where: { activationLink: req.params.link },
    });
    user.activated = true;
    user?.save();
    res.json(user);
  }

  async login(req, res, next) {
    console.log(req.body);
    const { email, password } = req.body;
    if (!email || !password) {
      const e = new Error("Неверный логин или пароль");
      e.status = 400;
      return next(e);
    }
    const visiter = await User.findOne({ where: { email: email } });
    if (!visiter) {
      return next(Error("Пользователь с таким email не зарегистрирован"));
    }

    const compare = bcrypt.compare(password, visiter.password);
    if (!compare) {
      return next(Error("Неверный логин или пароль"));
    }

    const token = getToken(visiter.id, visiter.email, visiter.role);
    res.json(token);
  }

  async create(req, res) {
    console.log(req.body);
    const photo = req.files?.photo;
    console.log("path.resolve()", path.resolve());
    let avatar = null;
    if (photo) {
      const photoName = v4() + photo.name;
      await photo.mv(path.join(__dirname, "..", "uploads", photoName));
      avatar = "/uploads/" + photoName;
    }

    const newUser = {
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      password: req.body.password,
      email: req.body.email,
      role: "USER",
      avatar,
    };

    const user = await User.create(newUser);
    res.status(201).json(user);
  }

  async getAllUsers(req, res) {
    const users = await User.findAll();
    return res.status(200).json(users);
  }

  async getUser(req, res) {
    const [user] = await User.findAll({
      where: { id: Number(req.params.id) },
    });
    if (user) {
      return res.status(200).json(user);
    }
    return res.status(404).json("Пользователь по заданному id не найден");
  }

  async update(req, res) {
    const user = await User.findByPk(req.params.id);
    console.log(req.body);
    if (!user) {
      return res
        .status(404)
        .json({ error: "Пользователь по заданному id не найден" });
    }

    await user.update(req.body);
    return res.status(200).json(user);
  }

  async delete(req, res) {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "Пользователь не найден" });
    }
    await user.destroy();
    return res.json({ success: true });
  }
}

export default new UserController();
