import mongoose, { Schema } from "mongoose";

const productSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, 'Name is required'],
        unique: true,
    },
    avaliable: {
        type: Boolean,
        default: false,
    },

    price: {
        type: Number,
        default: 0,
    },
    description: {
        type: String,
    },

    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true,
    }

})



productSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        delete (ret as any).password;
        delete (ret as any)._id;

        return ret;
    }
});

export const ProductModel = mongoose.model('Product', productSchema)