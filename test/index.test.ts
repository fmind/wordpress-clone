import { describe, it, expect } from 'vitest';
import { add } from '../src/index';

describe('dummy test', () => {
  it('should add two numbers', () => {
    expect(add(1, 2)).toBe(3);
  });
});
