import { NextFunction, Request, Response } from "express";
import { UploadedFile } from "express-fileupload";

export class FileUploadMiddleware {

    static containFiles(req: Request, res: Response, next: NextFunction) {

        // No files at all
        if (!req.files || Object.keys(req.files).length === 0) {
            return res.status(400).json({ error: "No files selected" });
        }

        // Get files from field "file" or "files"
        const files = req.files.file || req.files.files;

        if (!files) {
            return res.status(400).json({
                error: "Expected field 'file' or 'files' in upload"
            });
        }

        // Normalize → always make an array
        req.files.files = Array.isArray(files)
            ? files as UploadedFile[]
            : [files as UploadedFile];

        next();
    }
}
