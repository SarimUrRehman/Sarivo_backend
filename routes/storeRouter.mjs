import express from 'express';
import { createStore , getAllStores, getMyStore ,updateStoreStatus } from '../controller/Store/storeController.mjs';
import { authMiddleware } from '../Middleware/authMiddleware.mjs';
import { authorizedRole } from '../Middleware/roleMiddleware.mjs';


const Router = express.Router();

Router.post('/' , authMiddleware , authorizedRole("seller") , createStore );
Router.get('/', authMiddleware , authorizedRole("seller"), getMyStore);
Router.get('/admin', authMiddleware,authorizedRole("admin") , getAllStores);
Router.put('/:id/status', authMiddleware , authorizedRole("admin"),updateStoreStatus);

export default Router;
