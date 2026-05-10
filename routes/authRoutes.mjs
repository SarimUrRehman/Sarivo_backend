import express from 'express';
import { 
  SignIn, 
  GoogleLogin, 
  SignUp, 
  ForgotPassword, 
  ResetPassaword 
} from '../controller/Auth/AuthController.mjs';

const Router = express.Router();


Router.post('/signup', SignUp);


Router.post('/signin', SignIn);


Router.post('/google-signin', GoogleLogin);


Router.post('/forgot-password', ForgotPassword);

Router.post('/reset-password/:token', ResetPassaword);

export default Router;
