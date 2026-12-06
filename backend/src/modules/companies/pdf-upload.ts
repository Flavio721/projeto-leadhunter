import multer from "multer";
import { AppError } from "../../utils/AppError";

const MAX_PDF_SIZE = 10 * 1024 * 1024;

export const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== "application/pdf" && !file.originalname.toLowerCase().endsWith(".pdf")) {
      callback(new AppError("Envie um arquivo PDF.", 400));
      return;
    }
    callback(null, true);
  },
});
