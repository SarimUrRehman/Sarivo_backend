import express from "express";
import { chatController } from "../controller/ChatBot/chatController.mjs";

const Router = express.Router();

Router.post("/" , chatController);

export default Router;