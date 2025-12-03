import { CustomError } from '../../domain';
import { PaginationDto } from '../../domain/dtos/shared/pagination.dto';
import { CreateProductDto } from '../../domain/dtos/products/create-product';
import { ProductModel } from '../../data';

export class ProductService {

    constructor() { }

    async createProduct(createProductDto: CreateProductDto) {

        const productExists = await ProductModel.findOne({ name: createProductDto.name });
        if (productExists) throw CustomError.badRequest('product already exists');

        try {
            // ✅ FIX: spread DTO instead of nesting
            const product = new ProductModel({
                ...createProductDto
            });

            await product.save();

            return product;

        } catch (error: any) {
            console.error('Mongoose Error:', error);
            throw CustomError.internalServer('Internal Server');
        }
    }

    async getProducts(paginationDto: PaginationDto) {

        const { page, limit } = paginationDto;

        try {
            const [total, products] = await Promise.all([
                ProductModel.countDocuments(),
                ProductModel.find()
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .populate('user')
                    .populate('category')
            ]);

            return {
                page,
                limit,
                total,
                products
            };

        } catch (error: any) {
            console.error('Get Products Error:', error);
            throw CustomError.internalServer('Internal Server');
        }
    }
}
