import { Router } from 'express';
import { FileUploadController } from './controller';
import { FileUploadService } from '../services/file-upload.service';
import { FileUploadMiddleware } from '../middlewares/file-upload-middleware';
import { TypeMiddleware } from '../middlewares/type.middleware';
import { ImageRoutes } from '../images/routes';

export class FileUploadRoutes {

    static get routes(): Router {

        const router = Router();
        const controller = new FileUploadController(
            new FileUploadService()
        );

        // VALID TYPES
        const validTypes = ['users', 'products', 'categories'];

        // SINGLE UPLOAD
        router.post(
            '/single/:type',
            TypeMiddleware.validTypes(validTypes),
            FileUploadMiddleware.containFiles,
            controller.uploadFile
        );

        // MULTIPLE UPLOAD
        router.post(
            '/multiple/:type',
            TypeMiddleware.validTypes(validTypes),
            FileUploadMiddleware.containFiles,
            controller.uploadMultipleFiles
        );

        // Image routes
        router.use('/images', ImageRoutes.routes);

        return router;
    }
}