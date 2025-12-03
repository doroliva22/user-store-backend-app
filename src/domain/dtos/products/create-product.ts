import { Validators } from "../../../config/validators";

export class CreateProductDto {

    private constructor(
        public readonly name: string,
        public readonly available: boolean,
        public readonly price: number,
        public readonly description: string,
        public readonly user: string,
        public readonly category: string,
    ) { }

    static create(props: { [key: string]: any }): [string?, CreateProductDto?] {

        const {
            name,
            available,
            price,
            description,
            user,
            category,
        } = props;

        if (!name) return ['missing name'];

        if (!user) return ['missing user'];
        if (!Validators.isMongoID(user)) return ['invalid user ID'];

        if (!category) return ['missing category'];
        if (!Validators.isMongoID(category)) return ['invalid category ID'];

        if (price != null && typeof price !== 'number') {
            return ['price must be a number'];
        }

        return [
            undefined,
            new CreateProductDto(
                name,
                !!available,
                price,
                description,
                user,
                category,
            )
        ];
    }

}
