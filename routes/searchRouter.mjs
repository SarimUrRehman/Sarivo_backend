import express from 'express';
import { aiSearch } from '../controller/AISearch/SearchController.mjs';

const Router = express.Router();

Router.get('/search' , aiSearch);

export default Router;