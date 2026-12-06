import { describe, expect, it } from 'vitest';

import { HashMap } from '../src/hashMap.js';
import { Edge, hashEdge, equalEdges, compareEdges } from './hashCommon.js';

describe('HashMap', () => {
    it('allows to set and get items by key', () => {
        const weights = new HashMap<Edge, number>(hashEdge, equalEdges);
        weights.set({ from: 'A', to: 'B', type: 1 }, 10);
        weights.set({ from: 'A', to: 'B', type: 2 }, 20);
        weights.set({ from: 'A', to: 'C', type: 1 }, 30);
        weights.set({ from: 'D', to: 'B', type: 1 }, 40);

        expect(weights.size).toBe(4);

        expect(weights.has({ from: 'A', to: 'B', type: 1 })).toBe(true);
        expect(weights.has({ from: 'A', to: 'B', type: 2 })).toBe(true);
        expect(weights.has({ from: 'A', to: 'C', type: 1 })).toBe(true);
        expect(weights.has({ from: 'D', to: 'B', type: 1 })).toBe(true);

        expect(weights.get({ from: 'A', to: 'B', type: 1 })).toBe(10);
        expect(weights.get({ from: 'A', to: 'B', type: 2 })).toBe(20);
        expect(weights.get({ from: 'A', to: 'C', type: 1 })).toBe(30);
        expect(weights.get({ from: 'D', to: 'B', type: 1 })).toBe(40);

        expect(weights.has({ from: 'A', to: 'B', type: 3 })).toBe(false);
        expect(weights.has({ from: 'D', to: 'C', type: 1 })).toBe(false);

        expect(weights.get({ from: 'A', to: 'B', type: 3 })).toBe(undefined);
        expect(weights.get({ from: 'D', to: 'C', type: 1 })).toBe(undefined);
    });

    it('allows to change value by an existing key', () => {
        const weights = new HashMap<Edge, number>(hashEdge, equalEdges);
        weights.set({ from: 'A', to: 'B', type: 1 }, 10);
        weights.set({ from: 'E', to: 'F', type: 5 }, 50);

        weights.set({ from: 'A', to: 'B', type: 1 }, 60);

        expect(weights.size).toBe(2);
        expect(weights.get({ from: 'A', to: 'B', type: 1 })).toBe(60);
    });

    it('returns itself from set()', () => {
        const weights = new HashMap<Edge, number>(hashEdge, equalEdges);
        expect(weights.set({ from: 'A', to: 'B', type: 1 }, 10)).toBe(weights);
    });

    it('deletes by key', () => {
        const weights = new HashMap<Edge, number>(hashEdge, equalEdges);
        weights.set({ from: 'A', to: 'B', type: 1 }, 10);
        weights.set({ from: 'A', to: 'B', type: 2 }, 20);
        weights.set({ from: 'A', to: 'C', type: 1 }, 30);
        weights.set({ from: 'D', to: 'B', type: 1 }, 40);

        expect(weights.delete({ from: 'A', to: 'B', type: 1 })).toBe(true);
        expect(weights.delete({ from: 'A', to: 'B', type: 3 })).toBe(false);

        expect(weights.size).toBe(3);
        expect(weights.has({ from: 'A', to: 'B', type: 1 })).toBe(false);
        expect(weights.has({ from: 'A', to: 'B', type: 2 })).toBe(true);
        expect(weights.get({ from: 'A', to: 'B', type: 1 })).toBe(undefined);
        expect(weights.get({ from: 'A', to: 'B', type: 2 })).toBe(20);
    });

    it('can be cleared', () => {
        const weights = new HashMap<Edge, number>(hashEdge, equalEdges);
        weights.set({ from: 'A', to: 'B', type: 1 }, 10);
        weights.set({ from: 'A', to: 'B', type: 2 }, 20);
        weights.set({ from: 'A', to: 'C', type: 1 }, 30);
        weights.set({ from: 'D', to: 'B', type: 1 }, 40);

        weights.clear();
        expect(weights.size).toBe(0);
        expect(weights.has({ from: 'A', to: 'B', type: 1 })).toBe(false);
        expect(weights.has({ from: 'A', to: 'B', type: 2 })).toBe(false);
        expect(weights.get({ from: 'A', to: 'B', type: 1 })).toBe(undefined);
        expect(weights.get({ from: 'A', to: 'B', type: 2 })).toBe(undefined);
    });

    it('can be cloned', () => {
        const weights = new HashMap<Edge, number>(hashEdge, equalEdges);
        weights.set({ from: 'A', to: 'B', type: 1 }, 10);
        weights.set({ from: 'A', to: 'B', type: 2 }, 20);
        weights.set({ from: 'A', to: 'C', type: 1 }, 30);
        weights.set({ from: 'D', to: 'B', type: 1 }, 40);

        const clone = weights.clone();
        weights.clear();

        expect(clone.size).toBe(4);
        expect(clone.has({ from: 'A', to: 'B', type: 1 })).toBe(true);
        expect(clone.get({ from: 'A', to: 'B', type: 1 })).toBe(10);
    });

    it('can be enumerated', () => {
        const weights = new HashMap<Edge, number>(hashEdge, equalEdges);
        weights.set({ from: 'A', to: 'B', type: 1 }, 10);
        weights.set({ from: 'A', to: 'B', type: 2 }, 20);
        weights.set({ from: 'A', to: 'C', type: 1 }, 30);
        weights.set({ from: 'D', to: 'B', type: 1 }, 40);

        const keys = Array.from(weights.keys()).sort(compareEdges);
        expect(keys).toEqual([
            { from: 'A', to: 'B', type: 1 },
            { from: 'A', to: 'B', type: 2 },
            { from: 'A', to: 'C', type: 1 },
            { from: 'D', to: 'B', type: 1 },
        ]);

        const values = Array.from(weights.values()).sort((a, b) => a - b);
        expect(values).toEqual([10, 20, 30, 40]);

        const entries = Array.from(weights.entries()).sort((a, b) => compareEdges(a[0], b[0]));
        expect(entries).toEqual([
            [{ from: 'A', to: 'B', type: 1 }, 10],
            [{ from: 'A', to: 'B', type: 2 }, 20],
            [{ from: 'A', to: 'C', type: 1 }, 30],
            [{ from: 'D', to: 'B', type: 1 }, 40],
        ]);

        const items = Array.from(weights).sort((a, b) => compareEdges(a[0], b[0]));
        expect(items).toEqual([
            [{ from: 'A', to: 'B', type: 1 }, 10],
            [{ from: 'A', to: 'B', type: 2 }, 20],
            [{ from: 'A', to: 'C', type: 1 }, 30],
            [{ from: 'D', to: 'B', type: 1 }, 40],
        ]);

        let calledCount = 0;
        weights.forEach((value, key, collection) => {
            expect(weights.has(key)).toBe(true);
            expect(weights.get(key)).toBe(value);
            expect(collection).toBe(weights);
            calledCount++;
        });
        expect(calledCount).toBe(weights.size);
    });

    it('keeps the original insertion order', () => {
        const weights = new HashMap<number, string>(n => n % 10, (a, b) => a === b);
        weights.set(1, 'a');
        weights.set(2, 'b');
        weights.set(3, 'c');
        weights.set(11, 'aa');
        weights.set(22, 'bb');
        weights.set(33, 'cc');

        expect(Array.from(weights)).toEqual([
            [1, 'a'],
            [2, 'b'],
            [3, 'c'],
            [11, 'aa'],
            [22, 'bb'],
            [33, 'cc'],
        ]);

        weights.set(2, 'B');
        weights.set(11, 'AA');
        weights.set(4, 'D');
        expect(Array.from(weights)).toEqual([
            [1, 'a'],
            [2, 'B'],
            [3, 'c'],
            [11, 'AA'],
            [22, 'bb'],
            [33, 'cc'],
            [4, 'D'],
        ]);
    });

    it('supports getOrInsert and getOrInsertComputed', () => {
        const edges = new HashMap<Edge, number>(hashEdge, equalEdges);
        edges.set({ from: 'A', to: 'B', type: 1 }, 10);
        edges.set({ from: 'A', to: 'B', type: 2 }, 20);
        edges.set({ from: 'A', to: 'C', type: 1 }, 30);
        edges.set({ from: 'D', to: 'B', type: 1 }, 40);

        const existing = edges.getOrInsert({ from: 'A', to: 'B', type: 1 }, 50);
        expect(existing).toEqual(10);
        expect(edges.size).toEqual(4);

        const inserted = edges.getOrInsert({ from: 'A', to: 'F', type: 1 }, 60);
        expect(inserted).toEqual(60);
        expect(edges.size).toEqual(5);

        const computeValue = (edge: Edge) => 70 + edge.type;
        const computed1 = edges.getOrInsertComputed({ from: 'A', to: 'B', type: 3 }, computeValue);
        expect(computed1).toEqual(73);
        expect(edges.size).toEqual(6);

        const computed2 = edges.getOrInsertComputed({ from: 'A', to: 'B', type: 4 }, computeValue);
        expect(computed2).toEqual(74);
        expect(edges.size).toEqual(7);

        expect(Array.from(edges)).toEqual([
            [{ from: 'A', to: 'B', type: 1 }, 10],
            [{ from: 'A', to: 'B', type: 2 }, 20],
            [{ from: 'A', to: 'C', type: 1 }, 30],
            [{ from: 'D', to: 'B', type: 1 }, 40],
            [{ from: 'A', to: 'F', type: 1 }, 60],
            [{ from: 'A', to: 'B', type: 3 }, 73],
            [{ from: 'A', to: 'B', type: 4 }, 74],
        ] satisfies (readonly [Edge, number])[]);
    });
});
