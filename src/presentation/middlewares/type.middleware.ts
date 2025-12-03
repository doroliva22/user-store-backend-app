import { NextFunction, Request, Response } from "express";

export class TypeMiddleware {

    static validTypes(validTypes: string[]) {

        return (req: Request, res: Response, next: NextFunction) => {

            const type = req.params.type;

            if (!type || !validTypes.includes(type)) {
                return res.status(400).json({ error: "Invalid upload type" });
            }

            next();
        };
    }
}
