import express from 'express';
import { checkPaymentStatusPublic } from '../controllers/paymentController';
import {
  submitBankTransfer,
  getMyBankTransfers,
  listAllBankTransfers,
  verifyBankTransfer,
} from '../controllers/bankTransferController';
import { protect, authorize } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/uploadMiddleware';

const router = express.Router();

router.get('/payment/status/:orderId', checkPaymentStatusPublic);

// Bank Transfer (NEFT / IMPS) routes
router.post(
  '/payment/bank-transfer',
  protect,
  upload.single('screenshot'),
  submitBankTransfer
);
router.get('/payment/bank-transfer/my', protect, getMyBankTransfers);
router.get(
  '/payment/bank-transfer/all',
  protect,
  authorize('admin', 'super_admin', 'board'),
  listAllBankTransfers
);
router.patch(
  '/payment/bank-transfer/:id/verify',
  protect,
  authorize('admin', 'super_admin', 'board'),
  verifyBankTransfer
);

export default router;