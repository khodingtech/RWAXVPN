import { Router } from 'express';
import { authRouter } from './auth';
import { devicesRouter } from './devices';
import { peersRouter } from './peers';
import { catalogueRouter } from './catalogue';
import { accountRouter } from './account';

const router = Router();

// Mount all route modules
router.use('/auth', authRouter);
router.use('/devices', devicesRouter);
router.use('/peers', peersRouter);
router.use('/servers', catalogueRouter);
router.use('/account', accountRouter);

// Internal admin routes (Phase 2+)
// router.use('/internal', adminRouter);

export { router as routes };
