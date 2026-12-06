import { describe, expect, it } from 'vitest';

import { HashSet } from '../src/hashSet.js';
import {
    Edge, hashEdge, equalEdges, compareEdges,
    Vector, hashVector, equalVectors,
} from './hashCommon.js';

describe('HashSet', () => {
    it('allows to add items', () => {
        const edges = new HashSet<Edge>(hashEdge, equalEdges);
        edges.add({ from: 'A', to: 'B', type: 1 });
        edges.add({ from: 'A', to: 'B', type: 2 });
        edges.add({ from: 'A', to: 'C', type: 1 });
        edges.add({ from: 'D', to: 'B', type: 1 });

        expect(edges.has({ from: 'A', to: 'B', type: 1 })).toBe(true);
        expect(edges.has({ from: 'A', to: 'B', type: 2 })).toBe(true);
        expect(edges.has({ from: 'A', to: 'C', type: 1 })).toBe(true);
        expect(edges.has({ from: 'D', to: 'B', type: 1 })).toBe(true);

        expect(edges.has({ from: 'A', to: 'B', type: 3 })).toBe(false);
        expect(edges.has({ from: 'D', to: 'C', type: 1 })).toBe(false);
    });

    it('allows add already existing items', () => {
        const edges = new HashSet<Edge>(hashEdge, equalEdges);
        edges.add({ from: 'A', to: 'B', type: 1 });
        edges.add({ from: 'E', to: 'F', type: 5 });

        edges.add({ from: 'A', to: 'B', type: 1 });

        expect(edges.size).toBe(2);
        expect(edges.has({ from: 'A', to: 'B', type: 1 })).toBe(true);
    });

    it('returns itself from add()', () => {
        const edges = new HashSet<Edge>(hashEdge, equalEdges);
        expect(edges.add({ from: 'A', to: 'B', type: 1 })).toBe(edges);
    });

    it('deletes items', () => {
        const edges = new HashSet<Edge>(hashEdge, equalEdges);
        edges.add({ from: 'A', to: 'B', type: 1 });
        edges.add({ from: 'A', to: 'B', type: 2 });
        edges.add({ from: 'A', to: 'C', type: 1 });
        edges.add({ from: 'D', to: 'B', type: 1 });

        expect(edges.delete({ from: 'A', to: 'B', type: 1 })).toBe(true);
        expect(edges.delete({ from: 'A', to: 'B', type: 3 })).toBe(false);

        expect(edges.size).toBe(3);
        expect(edges.has({ from: 'A', to: 'B', type: 1 })).toBe(false);
        expect(edges.has({ from: 'A', to: 'B', type: 2 })).toBe(true);
    });

    it('can be cleared', () => {
        const edges = new HashSet<Edge>(hashEdge, equalEdges);
        edges.add({ from: 'A', to: 'B', type: 1 });
        edges.add({ from: 'A', to: 'B', type: 2 });
        edges.add({ from: 'A', to: 'C', type: 1 });
        edges.add({ from: 'D', to: 'B', type: 1 });

        edges.clear();
        expect(edges.size).toBe(0);
        expect(edges.has({ from: 'A', to: 'B', type: 1 })).toBe(false);
        expect(edges.has({ from: 'A', to: 'B', type: 2 })).toBe(false);
    });

    it('can be cloned', () => {
        const edges = new HashSet<Edge>(hashEdge, equalEdges);
        edges.add({ from: 'A', to: 'B', type: 1 });
        edges.add({ from: 'A', to: 'B', type: 2 });
        edges.add({ from: 'A', to: 'C', type: 1 });
        edges.add({ from: 'D', to: 'B', type: 1 });

        const clone = edges.clone();
        edges.clear();

        expect(clone.size).toBe(4);
        expect(clone.has({ from: 'A', to: 'B', type: 1 })).toBe(true);
    });

    it('can be enumerated', () => {
        const edges = new HashSet<Edge>(hashEdge, equalEdges);
        edges.add({ from: 'A', to: 'B', type: 1 });
        edges.add({ from: 'A', to: 'B', type: 2 });
        edges.add({ from: 'A', to: 'C', type: 1 });
        edges.add({ from: 'D', to: 'B', type: 1 });

        const keys = Array.from(edges.keys()).sort(compareEdges);
        expect(keys).toEqual([
            { from: 'A', to: 'B', type: 1 },
            { from: 'A', to: 'B', type: 2 },
            { from: 'A', to: 'C', type: 1 },
            { from: 'D', to: 'B', type: 1 },
        ]);

        const values = Array.from(edges.values()).sort(compareEdges);
        expect(values).toEqual([
            { from: 'A', to: 'B', type: 1 },
            { from: 'A', to: 'B', type: 2 },
            { from: 'A', to: 'C', type: 1 },
            { from: 'D', to: 'B', type: 1 },
        ]);

        const entries = Array.from(edges.entries()).sort((a, b) => compareEdges(a[0], b[0]));
        expect(entries).toEqual([
            [{ from: 'A', to: 'B', type: 1 }, { from: 'A', to: 'B', type: 1 }],
            [{ from: 'A', to: 'B', type: 2 }, { from: 'A', to: 'B', type: 2 }],
            [{ from: 'A', to: 'C', type: 1 }, { from: 'A', to: 'C', type: 1 }],
            [{ from: 'D', to: 'B', type: 1 }, { from: 'D', to: 'B', type: 1 }],
        ]);

        const items = Array.from(edges).sort(compareEdges);
        expect(items).toEqual([
            { from: 'A', to: 'B', type: 1 },
            { from: 'A', to: 'B', type: 2 },
            { from: 'A', to: 'C', type: 1 },
            { from: 'D', to: 'B', type: 1 },
        ]);

        let calledCount = 0;
        edges.forEach((value, key, collection) => {
            expect(value).toBe(key);
            expect(edges.has(key)).toBe(true);
            expect(collection).toBe(edges);
            calledCount++;
        });
        expect(calledCount).toBe(edges.size);
    });

    it('keeps the original insertion order', () => {
        const edges = new HashSet<number>(n => n % 10, (a, b) => a === b);
        edges.add(1);
        edges.add(2);
        edges.add(3);
        edges.add(11);
        edges.add(22);
        edges.add(33);

        expect(Array.from(edges)).toEqual([1, 2, 3, 11, 22, 33]);

        edges.add(2);
        edges.add(11);
        edges.add(4);
        expect(Array.from(edges)).toEqual([1, 2, 3, 11, 22, 33, 4]);
    });

    it('throws on set operations with a different hash and equals functions', () => {
        const first = new HashSet<number>(n => n % 10, (a, b) => a === b);
        const second = new HashSet<number>(n => n % 20, (a, b) => a === b);
        const message = 'Expected a HashSet instance with same hashCode and equals';
        expect(() => first.union(second)).toThrow(message);
        expect(() => first.intersection(second)).toThrow(message);
        expect(() => first.difference(second)).toThrow(message);
        expect(() => first.symmetricDifference(second)).toThrow(message);
        expect(() => first.isSubsetOf(second)).toThrow(message);
        expect(() => first.isSupersetOf(second)).toThrow(message);
        expect(() => first.isDisjointFrom(second)).toThrow(message);
    });

    it('supports union()', () => {
        const first = new HashSet(hashVector, equalVectors, [
            { x: 1, y: 1 },
            { x: 2, y: 3 },
            { x: 10, y: -5 },
            { x: -100, y: 0 },
        ]);
        const second = new HashSet(hashVector, equalVectors, [
            { x: -100, y: 0 },
            { x: -1, y: -1 },
            { x: 2, y: 3 },
            { x: -10, y: 5 },
        ]);
        const result = first.union(second);
        expect(Array.from(result)).toEqual([
            { x: 1, y: 1 },
            { x: 2, y: 3 },
            { x: 10, y: -5 },
            { x: -100, y: 0 },
            { x: -1, y: -1 },
            { x: -10, y: 5 },
        ]);
    });

    it('supports intersection()', () => {
        const first = new HashSet(hashVector, equalVectors, [
            { x: 1, y: 1 },
            { x: 2, y: 3 },
            { x: 10, y: -5 },
            { x: -100, y: 0 },
        ]);
        const second = new HashSet(hashVector, equalVectors, [
            { x: -100, y: 0 },
            { x: -1, y: -1 },
            { x: 2, y: 3 },
            { x: -10, y: 5 },
        ]);
        const result = first.intersection(second);
        expect(Array.from(result)).toEqual([
            { x: 2, y: 3 },
            { x: -100, y: 0 },
        ]);
    });

    it('supports difference()', () => {
        const first = new HashSet(hashVector, equalVectors, [
            { x: 1, y: 1 },
            { x: 2, y: 3 },
            { x: 10, y: -5 },
            { x: -100, y: 0 },
        ]);
        const second = new HashSet(hashVector, equalVectors, [
            { x: -100, y: 0 },
            { x: -1, y: -1 },
            { x: 2, y: 3 },
            { x: -10, y: 5 },
        ]);
        const result = first.difference(second);
        expect(Array.from(result)).toEqual([
            { x: 1, y: 1 },
            { x: 10, y: -5 },
        ]);
    });

    it('supports symmetricDifference()', () => {
        const first = new HashSet(hashVector, equalVectors, [
            { x: 1, y: 1 },
            { x: 2, y: 3 },
            { x: 10, y: -5 },
            { x: -100, y: 0 },
        ]);
        const second = new HashSet(hashVector, equalVectors, [
            { x: -100, y: 0 },
            { x: -1, y: -1 },
            { x: 2, y: 3 },
            { x: -10, y: 5 },
        ]);
        const result = first.symmetricDifference(second);
        expect(Array.from(result)).toEqual([
            { x: 1, y: 1 },
            { x: 10, y: -5 },
            { x: -1, y: -1 },
            { x: -10, y: 5 },
        ]);
    });

    it('supports isSubsetOf(), isSupersetOf() and isDisjointFrom()', () => {
        const first = new HashSet(hashVector, equalVectors, [
            { x: 2, y: 3 },
            { x: -100, y: 0 },
        ]);
        const second = new HashSet(hashVector, equalVectors, [
            { x: -100, y: 0 },
            { x: -1, y: -1 },
            { x: 2, y: 3 },
            { x: -10, y: 5 },
        ]);
        const third = new HashSet(hashVector, equalVectors, [
            { x: -1, y: -1 },
            { x: -10, y: 5 },
        ]);
        
        // any set is both subset and superset of itself
        expect(first.isSubsetOf(first)).toBeTruthy();
        expect(first.isSupersetOf(first)).toBeTruthy();

        expect(second.isSubsetOf(second)).toBeTruthy();
        expect(second.isSupersetOf(second)).toBeTruthy();

        expect(third.isSubsetOf(third)).toBeTruthy();
        expect(third.isSupersetOf(third)).toBeTruthy();

        // a.isSubsetOf(b) <=> b.isSupersetOf(a)
        expect(first.isSubsetOf(second)).toBeTruthy();
        expect(first.isSupersetOf(second)).toBeFalsy();
        expect(second.isSubsetOf(first)).toBeFalsy();
        expect(second.isSupersetOf(first)).toBeTruthy();

        expect(third.isSubsetOf(second)).toBeTruthy();
        expect(third.isSupersetOf(second)).toBeFalsy();
        expect(second.isSubsetOf(third)).toBeFalsy();
        expect(second.isSupersetOf(third)).toBeTruthy();

        // disjoint sets
        expect(first.isDisjointFrom(third)).toBeTruthy();
        expect(third.isDisjointFrom(first)).toBeTruthy();

        expect(first.isSubsetOf(third)).toBeFalsy();
        expect(first.isSupersetOf(third)).toBeFalsy();
        expect(third.isSubsetOf(first)).toBeFalsy();
        expect(third.isSupersetOf(first)).toBeFalsy();

        expect(first.isDisjointFrom(second)).toBeFalsy();
        expect(second.isDisjointFrom(first)).toBeFalsy();
        expect(third.isDisjointFrom(second)).toBeFalsy();
        expect(second.isDisjointFrom(third)).toBeFalsy();
    });
});
