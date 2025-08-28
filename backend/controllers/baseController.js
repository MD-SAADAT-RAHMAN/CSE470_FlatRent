class BaseController {
    constructor(model) {
        this.model = model;
    }

    // Create new document
    async create(req, res) {
        try {
            const document = await this.model.create(req.body);
            res.status(201).json(document);
        } catch (error) {
            res.status(400).json({ message: 'Error creating document', error });
        }
    }

    // Get all documents
    async getAll(req, res) {
        try {
            const documents = await this.model.find().sort({ createdAt: -1 });
            res.json(documents);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching documents', error });
        }
    }

    // Get document by ID
    async getById(req, res) {
        try {
            const document = await this.model.findById(req.params.id);
            if (!document) {
                return res.status(404).json({ message: 'Document not found' });
            }
            res.json(document);
        } catch (error) {
            res.status(500).json({ message: 'Error fetching document', error });
        }
    }

    // Update document
    async update(req, res) {
        try {
            const document = await this.model.findByIdAndUpdate(
                req.params.id,
                req.body,
                { new: true, runValidators: true }
            );

            if (!document) {
                return res.status(404).json({ message: 'Document not found' });
            }

            res.json(document);
        } catch (error) {
            res.status(500).json({ message: 'Error updating document', error });
        }
    }

    // Delete document
    async delete(req, res) {
        try {
            const document = await this.model.findByIdAndDelete(req.params.id);

            if (!document) {
                return res.status(404).json({ message: 'Document not found' });
            }

            res.json({ message: 'Document deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error deleting document', error });
        }
    }

    // Search documents
    async search(req, res) {
        try {
            const query = req.query;
            const documents = await this.model.find(query).sort({ createdAt: -1 });
            res.json(documents);
        } catch (error) {
            res.status(500).json({ message: 'Error searching documents', error });
        }
    }
}

module.exports = BaseController;
