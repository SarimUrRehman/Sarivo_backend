import express from 'express';
import { GetHomepageConfig , CreateHomepageConfig , DeleteHomepageConfig , UpdateHomepageConfig ,  getHomepageById} from '../controller/HomePage/homePage.mjs';
import { authMiddleware } from '../Middleware/authMiddleware.mjs';
import { authorizedRole } from '../Middleware/roleMiddleware.mjs';

const Router = express.Router();
// Only admin can create
Router.post('/' , authMiddleware , authorizedRole('admin') , CreateHomepageConfig);


Router.get('/', GetHomepageConfig);
Router.get('/:id', authMiddleware, authorizedRole('admin'), getHomepageById);


Router.put('/:id' , authMiddleware , authorizedRole('admin') ,UpdateHomepageConfig);

Router.delete('/:id' , authMiddleware , authorizedRole('admin') , DeleteHomepageConfig);

export default Router;