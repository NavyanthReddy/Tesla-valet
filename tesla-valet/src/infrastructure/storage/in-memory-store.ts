export class InMemoryStore<T extends { id: string }> {
    private readonly items = new Map<string, T>();

    public getAll(): T[] {
        return Array.from(this.items.values());
    }

    public getById(id: string): T | null {
        return this.items.get(id) ?? null;
    }

    public has(id: string): boolean {
        return this.items.has(id);
    }

    public save(item: T): void {
        this.items.set(item.id, item);
    }

    public update(item: T): void {
        this.items.set(item.id, item);
    }

    public delete(id: string): void {
        this.items.delete(id);
    }
}
