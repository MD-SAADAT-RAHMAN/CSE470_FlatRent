class ResponseFormatter {
    static success(data, message = 'Success', statusCode = 200) {
        return {
            success: true,
            message,
            data,
            timestamp: new Date().toISOString()
        };
    }

    static error(message, statusCode = 500, details = null) {
        return {
            success: false,
            message,
            statusCode,
            details,
            timestamp: new Date().toISOString()
        };
    }

    static paginated(data, page, limit, total, message = 'Success') {
        return {
            success: true,
            message,
            data,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            },
            timestamp: new Date().toISOString()
        };
    }

    static list(data, message = 'Success') {
        return {
            success: true,
            message,
            count: data.length,
            data,
            timestamp: new Date().toISOString()
        };
    }

    static created(data, message = 'Resource created successfully') {
        return this.success(data, message, 201);
    }

    static updated(data, message = 'Resource updated successfully') {
        return this.success(data, message, 200);
    }

    static deleted(message = 'Resource deleted successfully') {
        return this.success(null, message, 200);
    }

    static notFound(message = 'Resource not found') {
        return this.error(message, 404);
    }

    static unauthorized(message = 'Unauthorized access') {
        return this.error(message, 401);
    }

    static forbidden(message = 'Forbidden access') {
        return this.error(message, 403);
    }

    static validationError(details, message = 'Validation failed') {
        return this.error(message, 400, details);
    }

    static conflict(message = 'Resource conflict') {
        return this.error(message, 409);
    }
}

module.exports = ResponseFormatter;
