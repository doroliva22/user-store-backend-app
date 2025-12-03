import { CategoryModel } from '../../data';
import { CustomError } from '../../domain';
import { CreateCategoryDto } from '../../domain/dtos/category/create-category';
import { UserEntity } from '../../domain/entities/user.entity';
import { PaginationDto } from '../../domain/dtos/shared/pagination.dto';




export class CategoryService {


    constructor() { }

    async createCategory(CreateCategoryDto: CreateCategoryDto, user: UserEntity) {

        const categoryExists = await CategoryModel.findOne({ name: CreateCategoryDto.name });
        if (categoryExists) throw CustomError.badRequest('category already exists');


        try {

            const category = new CategoryModel({
                ...CreateCategoryDto,
                user: user.id
            })

            await category.save();

            return {
                id: category.id,
                name: category.name,
                available: category.available
            }

        } catch (error) {
            throw CustomError.internalServer(`Internal Server`)
        }

    }

    async getCategories(paginationDto: PaginationDto) {


        const { page, limit } = paginationDto

        try {


            const total = await CategoryModel.countDocuments();
            const categories = await CategoryModel.find()
                .skip((page - 1) * limit)
                .limit(limit)

            return {
                page: page,
                limit: limit,
                total: total,
                categories: categories.map(cat => ({
                    id: cat.id,
                    name: cat.name,
                    available: cat.available,
                }))
            }

        } catch (error) {
            throw CustomError.internalServer('Internal Server');
        }

    }



}