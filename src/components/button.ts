export class Button {
    private text: string;

    constructor(text: string) {
        this.text = text;
    }

    public render(): string {
        return `<button>${this.text}</button>`;
    }
}
