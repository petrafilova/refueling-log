import express from 'express';

import * as exportController from '../controllers/export';
import isAuth from '../middleware/is-auth';

const router = express.Router();

router.get('/', isAuth, exportController.exportData);

export default router;
