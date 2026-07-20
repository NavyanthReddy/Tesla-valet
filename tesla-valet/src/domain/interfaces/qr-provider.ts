export interface QrProvider {
    generate(value: string): Promise<string>;
    decode(value: string): Promise<string>;
}