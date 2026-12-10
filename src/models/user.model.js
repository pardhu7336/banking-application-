
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// 1. Create User Schema
const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, 'Email is required'],
            trim: true,
            lowercase: true,
            match: [
                /^[\w.-]+@([\w-]+\.)+[\w-]{2,}$/,
                'Please provide a valid email address'
            ],
            unique: true
        },

        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true
        },

        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters long'],
            select: false
        },
        systemUser:{
            type:Boolean,
            default:false,
            immutable:true,
            select:false
        }
    },
    {
        timestamps: true
    }
);

// 2. Hash password before saving
userSchema.pre('save', async function () {

    // Check whether password was modified
    if (!this.isModified('password')) {
        return;
    }

    // Generate password hash
    const saltRounds = 10;

    const hashedPassword = await bcrypt.hash(
        this.password,
        saltRounds
    );

    // Replace original password with hashed password
    this.password = hashedPassword;
});

// 3. Compare entered password with hashed password
userSchema.methods.comparePassword = async function (candidatePassword) {

    return await bcrypt.compare(
        candidatePassword,
        this.password
    );
};

// 4. Create User Model
const User = mongoose.model('User', userSchema);

// 5. Export User Model
module.exports = User;
