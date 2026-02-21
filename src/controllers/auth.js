const prisma = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const generateToken = (id, role, email, name) => {
    return jwt.sign({ id, role, email, name }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

exports.register = async (req, res, next) => {
    try {
        const { email, password, name, role } = req.body;

        const userExists = await prisma.user.findUnique({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: role || 'MANAGER',
            },
        });

        res.status(201).json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            imageUrl: user.imageUrl,
            phone: user.phone,
            address: user.address,
            paymentOption: user.paymentOption,
            token: generateToken(user.id, user.role, user.email, user.name),
        });
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({ where: { email } });

        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                imageUrl: user.imageUrl,
                phone: user.phone,
                address: user.address,
                paymentOption: user.paymentOption,
                token: generateToken(user.id, user.role, user.email, user.name),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        next(error);
    }
};

exports.getMe = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, name: true, email: true, role: true, imageUrl: true, phone: true, address: true, paymentOption: true },
        });

        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        next(error);
    }
};

exports.updateProfile = async (req, res, next) => {
    try {
        const { name, imageUrl, phone, address, paymentOption } = req.body;

        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: {
                name,
                imageUrl,
                phone,
                address,
                paymentOption
            }
        });

        res.json({
            _id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            imageUrl: updatedUser.imageUrl,
            phone: updatedUser.phone,
            address: updatedUser.address,
            paymentOption: updatedUser.paymentOption,
            token: generateToken(updatedUser.id, updatedUser.role, updatedUser.email, updatedUser.name),
        });
    } catch (error) {
        next(error);
    }
};
