const CategoryController = require('../controllers/category.js');
const UserController = require('../controllers/user.js');

async function canManageCategories(userId) {
    const user = await UserController.getById(userId);
    return Boolean(user) && user.role === 'parent';
}

class Category {
    constructor(){
    }

    async getAll(req, res) {
        try {
            const categories = await CategoryController.getAll();

            res.status(200).json(categories);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async getById(req, res) {
        try {
            const id = Number(req.params.id);

            const category = await CategoryController.getById(id);

            res.status(200).json(category);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            if (!await canManageCategories(req.user.id)) {
                return res.status(403).json({ error: 'Você não tem permissão para gerenciar categorias' });
            }
            const { name, description } = req.body;

            const newCategory = await CategoryController.create(name, description);

            res.status(201).json(newCategory);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    async update(req, res) {
        try {
            if (!await canManageCategories(req.user.id)) {
                return res.status(403).json({ error: 'Você não tem permissão para gerenciar categorias' });
            }
            const { id } = req.params;
            const { name, description } = req.body;

            const category = await CategoryController.update(Number(id), name, description);

            res.status(200).json(category);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    
    async delete(req, res) {
        try {
            if (!await canManageCategories(req.user.id)) {
                return res.status(403).json({ error: 'Você não tem permissão para gerenciar categorias' });
            }
            const id = Number(req.params.id);

            const category = await CategoryController.getById(id);
            if (!category) {
                return res.status(404).json({ error: 'Categoria não encontrada' });
            }
            if (await CategoryController.countExpenses(id) > 0) {
                return res.status(409).json({ error: 'Categoria em uso por lançamentos e não pode ser excluída' });
            }

            await CategoryController.delete(id);

            return res.status(204).end();
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = new Category();