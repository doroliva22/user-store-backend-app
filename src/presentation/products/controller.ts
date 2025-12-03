import { Request, Response } from "express"
import { CustomError } from "../../domain"
import { PaginationDto } from '../../domain/dtos/shared/pagination.dto';
import { CreateProductDto } from "../../domain/dtos/products/create-product";
import { ProductService } from "../services/product.service";

export class ProductController {

    constructor(
        private readonly productService: ProductService
    ) { }

    private handleError = (error: unknown, res: Response) => {
        if (error instanceof CustomError) {
            return res.status(error.statusCode).json({ error: error.message })
        }

        console.error(error);
        return res.status(500).json({ error: 'Internal server error' })
    }

    createProduct = (req: Request, res: Response) => {

        const userId = (req as any).user.id;

        const [error, createProductDto] = CreateProductDto.create({
            ...req.body,
            user: userId
        });

        if (error) return res.status(400).json({ error });

        this.productService.createProduct(createProductDto!)
            .then(product => res.status(201).json(product))
            .catch(error => this.handleError(error, res));
    }

    getProduct = (req: Request, res: Response) => {

        const { page = 1, limit = 10 } = req.query;
        const [error, paginationDto] = PaginationDto.create(+page, +limit);

        if (error) return res.status(400).json({ error });

        this.productService.getProducts(paginationDto!)
            .then(products => res.json(products))
            .catch(error => this.handleError(error, res));
    }
}