import path from "path";
import fs from "fs";
import { UploadedFile } from "express-fileupload";
import { Uuid } from "../../config/uuid.adapter";

export class FileUploadService {

    constructor(
        // Store the function, NOT its return value
        private readonly uuid: () => string = Uuid.v4
    ) { }

    private checkFolder(folderPath: string) {
        if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
        }
    }

    async uploadSingle(
        file: UploadedFile,
        folder: string = "uploads",
        validExtensions: string[] = ["png", "jpg", "jpeg", "gif"]
    ) {
        try {
            const fileExtension = file.mimetype.split("/").at(1);

            if (!fileExtension || !validExtensions.includes(fileExtension)) {
                throw new Error(`Invalid file extension: .${fileExtension}`);
            }

            const destination = path.resolve(__dirname, "../../../", folder);
            this.checkFolder(destination);

            const fileName = `${this.uuid()}.${fileExtension}`;
            const filePath = `${destination}/${fileName}`;

            await file.mv(filePath);

            return {
                message: "File uploaded successfully",
                fileName,
                path: filePath,
            };
        } catch (err) {
            console.error("Upload error:", err);
            throw err;
        }
    }

    async uploadMultiple(
        files: UploadedFile[],
        folder: string = "uploads",
        validExtensions: string[] = ["png", "jpg", "jpeg", "gif"]
    ) {

        const fileNames = await Promise.all(
            files.map(file => this.uploadSingle(file, folder, validExtensions))
        )

        return fileNames

    }
}
