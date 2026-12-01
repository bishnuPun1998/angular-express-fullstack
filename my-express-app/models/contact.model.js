const mongoose = require('mongoose');
const { CATEGORIES, STATUSES } = require('../config/contact.constants');

const contactSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            trim: true,
            lowercase: true,
            maxlength: 254
        },

        subject: {
            type: String,
            required: [true, 'Subject is required'],
            trim: true,
            minlength: 3,
            maxlength: 150
        },

        message: {
            type: String,
            required: [true, 'Message is required'],
            trim: true,
            minlength: 10,
            maxlength: 2000
        },

        category: {
            type: String,
            enum: CATEGORIES,
            default: 'general'
        },

        status: {
            type: String,
            enum: STATUSES,
            default: 'new'
        }
    },
    {
        timestamps: true,
        toJSON: {
            // API shape: { id, ... } instead of { _id, __v, ... }
            transform: (doc, ret) => {
                ret.id = ret._id.toString();
                delete ret._id;
                delete ret.__v;
                return ret;
            }
        }
    }
);

// Indexes that match the filters / default sort used by the list API
contactSchema.index({ createdAt: -1 });
contactSchema.index({ status: 1, createdAt: -1 });
contactSchema.index({ category: 1, createdAt: -1 });
contactSchema.index({ email: 1 });

module.exports = mongoose.model('Contact', contactSchema);
