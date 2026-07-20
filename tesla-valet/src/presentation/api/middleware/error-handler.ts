import { DomainException } from "../../../application/exceptions/domain-exception";
import type { HttpHandler } from "../types";

export const errorHandler: HttpHandler = async (req, res, next) => {
    const error = next ? undefined : undefined;
    res.statusCode = 404;
    res.send({
        success: false,
        message: "Route not found",
        path: req.path,
    });

    if (error) {
        console.error(error);
    }
};

export function withErrorHandling(handler: HttpHandler): HttpHandler {
    return async (req, res, next) => {
        try {
            await handler(req, res, next);
        } catch (error) {
            const statusCode = error instanceof DomainException ? error.statusCode : 500;
            const message = error instanceof Error ? error.message : "Unexpected error";

            res.statusCode = statusCode;
            res.send({
                success: false,
                message,
            });
        }
    };
}
