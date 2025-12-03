import { Request, Response } from "express";
import { CustomError } from "../../domain";
import { FileUploadService } from "../services/file-upload.service";
import { UploadedFile } from "express-fileupload";

export class FileUploadController {

    constructor(
        private readonly fileUploadService: FileUploadService,
    ) { }

    private handleError = (error: unknown, res: Response) => {
        if (error instanceof CustomError) {
            return res.status(error.statusCode).json({ error: error.message });
        }

        console.error(error);
        return res.status(500).json({ error: "Internal server error" });
    };

    // ---------------------------------------------------------
    // SINGLE FILE UPLOAD
    // ---------------------------------------------------------
    uploadFile = async (req: Request, res: Response) => {
        try {
            const type = req.params.type;

            if (!req.files || !req.files.file) {
                return res.status(400).json({ error: "Missing 'file' field in request" });
            }

            const file = req.files.file as UploadedFile;

            const uploaded = await this.fileUploadService.uploadSingle(file, `uploads/${type}`);

            return res.json(uploaded);

        } catch (error) {
            return this.handleError(error, res);
        }
    };

    // ---------------------------------------------------------
    // MULTIPLE FILE UPLOAD
    // ---------------------------------------------------------
    uploadMultipleFiles = async (req: Request, res: Response) => {
        try {
            const type = req.params.type;

            if (!req.files || !req.files.files) {
                return res.status(400).json({ error: "Missing 'files' field in request" });
            }

            // If it's a single file, wrap it into an array
            const files = Array.isArray(req.files.files)
                ? req.files.files
                : [req.files.files];

            const uploaded = await this.fileUploadService.uploadMultiple(files, `uploads/${type}`);

            return res.json(uploaded);

        } catch (error) {
            return this.handleError(error, res);
        }
    };
}
