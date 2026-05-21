import { describe, it, expect } from 'vitest';
import { Button } from '../src/components/button.js';

describe('Button', () => {
    it('should render a button with the correct text', () => {
        const button = new Button('Click Me');
        expect(button.render()).toBe('<button>Click Me</button>');
    });
});
