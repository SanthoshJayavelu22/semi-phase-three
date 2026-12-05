import { Request, Response } from 'express';
import { BankTransfer } from '../models/bankTransferModel';
import { Institute } from '../models/instituteModel';
import { sendSuccess, sendError } from '../utils/responseFormatter';

export const submitBankTransfer = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id || (req as any).user?.id;
    if (!userId) {
      return sendError({ req, res, statusCode: 401, message: 'Unauthorized' });
    }

    const { paymentType, referenceId, paymentMode, utrNumber, paymentDate, amount, remarks } = req.body;

    if (!paymentType || !paymentMode || !utrNumber || !paymentDate || !amount) {
      return sendError({
        req,
        res,
        statusCode: 400,
        message: 'paymentType, paymentMode, utrNumber, paymentDate, and amount are required',
      });
    }

    const file = (req as any).file || (req as any).files?.screenshot?.[0];
    if (!file) {
      return sendError({
        req,
        res,
        statusCode: 400,
        message: 'Payment screenshot is required',
      });
    }

    const screenshotUrl =
      file.secure_url ||
      (file.path && file.path.startsWith('http') ? file.path : `/uploads/${file.filename}`);

    // Find user's institute if applicable
    const institute = await Institute.findOne({ user: userId }).select('_id');

    const transfer = await BankTransfer.create({
      paymentType,
      referenceId,
      institute: institute?._id,
      submittedBy: userId,
      paymentMode,
      utrNumber: String(utrNumber).trim(),
      paymentDate: new Date(paymentDate),
      amount: Number(amount),
      screenshotUrl,
      remarks,
      status: 'Pending',
    });

    return sendSuccess({
      req,
      res,
      statusCode: 201,
      message: 'Bank transfer details submitted for admin verification',
      data: transfer,
    });
  } catch (error: any) {
    return sendError({ req, res, statusCode: 500, message: error.message });
  }
};

export const getMyBankTransfers = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id || (req as any).user?.id;
    const { paymentType } = req.query;

    const filter: any = { submittedBy: userId };
    if (paymentType) filter.paymentType = paymentType;

    const transfers = await BankTransfer.find(filter).sort({ createdAt: -1 });
    return sendSuccess({ req, res, message: 'Bank transfers retrieved', data: transfers });
  } catch (error: any) {
    return sendError({ req, res, statusCode: 500, message: error.message });
  }
};

export const listAllBankTransfers = async (req: Request, res: Response) => {
  try {
    const { status, paymentType } = req.query;
    const filter: any = {};
    if (status && status !== 'All') filter.status = status;
    if (paymentType && paymentType !== 'All') filter.paymentType = paymentType;

    const transfers = await BankTransfer.find(filter)
      .populate('submittedBy', 'name email')
      .populate('institute', 'orgName emailAddress user')
      .populate('verifiedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    // Backfill institute for transfers submitted before the Institute doc was created,
    // and normalize local Windows paths to /uploads/<filename>
    const missingUserIds = transfers
      .filter((t) => !t.institute && t.submittedBy?._id)
      .map((t) => t.submittedBy._id);

    const instByUser: Record<string, any> = {};
    if (missingUserIds.length > 0) {
      const institutes = await Institute.find({ user: { $in: missingUserIds } })
        .select('_id orgName emailAddress user')
        .lean();
      for (const inst of institutes) {
        instByUser[String(inst.user)] = inst;
      }
    }

    const normalized = transfers.map((t) => {
      const inst = t.institute || (t.submittedBy?._id ? instByUser[String(t.submittedBy._id)] : null);
      let url = t.screenshotUrl || '';
      if (url && !url.startsWith('http') && !url.startsWith('/uploads/')) {
        const idx = url.lastIndexOf('uploads');
        if (idx !== -1) {
          url = '/' + url.slice(idx).replace(/\\/g, '/');
        }
      }
      return {
        ...t,
        institute: inst || t.institute,
        screenshotUrl: url,
      };
    });

    return sendSuccess({ req, res, message: 'All bank transfers retrieved', data: normalized });
  } catch (error: any) {
    return sendError({ req, res, statusCode: 500, message: error.message });
  }
};

export const verifyBankTransfer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;
    const adminId = (req as any).user?._id || (req as any).user?.id;

    if (!['Verified', 'Rejected'].includes(status)) {
      return sendError({ req, res, statusCode: 400, message: 'Status must be Verified or Rejected' });
    }

    const transfer = await BankTransfer.findById(id);
    if (!transfer) {
      return sendError({ req, res, statusCode: 404, message: 'Bank transfer record not found' });
    }

    transfer.status = status;
    transfer.verifiedBy = adminId;
    transfer.verifiedAt = new Date();
    if (status === 'Rejected' && rejectionReason) {
      transfer.rejectionReason = rejectionReason;
    }

    await transfer.save();

    // If verified and linked to institute onboarding, mark institute payment as Completed
    if (status === 'Verified' && transfer.paymentType === 'institute_onboarding') {
      const targetInstituteId =
        transfer.institute ||
        (await Institute.findOne({ user: transfer.submittedBy }).select('_id'))?._id;
      if (targetInstituteId) {
        await Institute.findByIdAndUpdate(targetInstituteId, {
          paymentStatus: 'Completed',
          razorpayPaymentId: transfer.utrNumber,
        });
      }
    }

    return sendSuccess({
      req,
      res,
      message: `Bank transfer ${status.toLowerCase()} successfully`,
      data: transfer,
    });
  } catch (error: any) {
    return sendError({ req, res, statusCode: 500, message: error.message });
  }
};
