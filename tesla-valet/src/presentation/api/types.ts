export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface HttpRequest {
    method: HttpMethod;
    path: string;
    params: Record<string, string>;
    query?: Record<string, string | string[] | undefined>;
    body?: unknown;
}

export interface HttpResponse {
    statusCode: number;
    body: unknown;
    json(payload: unknown): void;
    send(payload: unknown): void;
}

export type HttpHandler = (req: HttpRequest, res: HttpResponse, next?: (error?: unknown) => void) => Promise<void> | void;

export interface RouteDefinition {
    method: HttpMethod | "ALL";
    path: string;
    handler: HttpHandler;
}
