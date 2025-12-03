import { Request, Response } from "express";
import fs from "fs";
import path from "path";

export class ImageController {

    getImage = (req: Request, res: Response) => {
        const { type, img } = req.params;

        // Build the absolute path to: uploads/<type>/<img>
        const imagePath = path.resolve(__dirname, `../../../uploads/${type}/${img}`);

        if (!fs.existsSync(imagePath)) {
            return res.status(404).json({ error: "Image not found" });
        }

        return res.sendFile(imagePath);
    };
}
