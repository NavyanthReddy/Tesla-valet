import { AppContainer } from "../../infrastructure/config/app-container";
import { createApiRoutes } from "./index";
import type { HttpHandler, HttpRequest, HttpResponse, RouteDefinition } from "./types";

export class ApiRouter {
    private readonly routes: RouteDefinition[];

    constructor(container: AppContainer = new AppContainer()) {
        this.routes = createApiRoutes(container);
    }

    public getHandler(): HttpHandler {
        return async (req, res) => {
            const matchedRoute = this.routes.find((route) => {
                if (route.method !== "ALL" && route.method !== req.method) {
                    return false;
                }

                return this.matchPath(route.path, req.path);
            });

            if (!matchedRoute) {
                res.statusCode = 404;
                res.send({ success: false, message: "Route not found", path: req.path });
                return;
            }

            req.params = {} as Record<string, string>;
            await matchedRoute.handler(req, res);
        };
    }

    private matchPath(routePath: string, requestPath: string): boolean {
        const params = this.extractParams(routePath, requestPath);
        return Object.keys(params).length > 0 || routePath === requestPath;
    }

    private extractParams(routePath: string, requestPath: string): Record<string, string> {
        const routeSegments = routePath.split("/").filter(Boolean);
        const requestSegments = requestPath.split("/").filter(Boolean);

        if (routeSegments.length !== requestSegments.length) {
            return {};
        }

        const params: Record<string, string> = {};

        for (let index = 0; index < routeSegments.length; index += 1) {
            const routeSegment = routeSegments[index];
            const requestSegment = requestSegments[index];

            if (routeSegment.startsWith(":")) {
                params[routeSegment.slice(1)] = requestSegment;
                continue;
            }

            if (routeSegment !== requestSegment) {
                return {};
            }
        }

        return params;
    }
}

export function createHttpRequest(method: string, path: string, body?: unknown): HttpRequest {
    return {
        method: method as HttpRequest["method"],
        path,
        params: {},
        body,
    };
}

export function createHttpResponse(): HttpResponse {
    return {
        statusCode: 200,
        body: undefined,
        json(payload: unknown) {
            this.body = payload;
        },
        send(payload: unknown) {
            this.body = payload;
        },
    };
}
