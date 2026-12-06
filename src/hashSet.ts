import { HashMap } from './hashMap.js';

/**
 * Represents a read-only hash set data structure that can be cloned.
 */
export interface ReadonlyHashSet<K> extends ReadonlySet<K> {
    /**
     * Creates a mutable copy of this set with the same hash
     * and equality functions.
     */
    clone(): HashSet<K>;
}

/**
 * Hash set data structure with custom hash and equality functions
 * to use arbitrary composite items.
 */
export class HashSet<K> implements Set<K>, ReadonlyHashSet<K> {
    private _map: HashMap<K, true>;

    [Symbol.toStringTag] = 'HashSet';

    constructor(
        private readonly _hashCode: (key: K) => number,
        private readonly _equals: (k1: K, k2: K) => boolean,
        items?: Iterable<K> | null
    ) {
        this._map = new HashMap(_hashCode, _equals);
        if (items) {
            for (const item of items) {
                this.add(item);
            }
        }
    }

    get size(): number {
        return this._map.size;
    }

    has(key: K): boolean {
        return this._map.has(key);
    }

    add(key: K): this {
        this._map.set(key, true);
        return this;
    }

    delete(key: K): boolean {
        return this._map.delete(key);
    }

    clear(): void {
        this._map.clear();
    }

    clone(): HashSet<K> {
        const clone = new HashSet<K>(this._hashCode, this._equals);
        this.forEach(key => clone.add(key));
        return clone;
    }

    forEach(callback: (value: K, key: K, set: Set<K>) => void): void {
        this._map.forEach((_value, key) => callback(key, key, this));
    }

    keys(): SetIterator<K> {
        return this._map.keys();
    }

    values(): SetIterator<K> {
        return this._map.keys();
    }

    *entries(): SetIterator<[K, K]> {
        for (const key of this.keys()) {
            yield [key, key];
        }
    }

    [Symbol.iterator](): SetIterator<K> {
        return this._map.keys();
    }

    union<U>(other: ReadonlySetLike<U>): Set<K | U> {
        HashSet._assertSameHashEquals(this, other);
        const result = this.clone() as HashSet<K | U>;
        for (const item of other) {
            result.add(item);
        }
        return result;
    }

    intersection<U>(other: ReadonlySetLike<U>): Set<K & U> {
        HashSet._assertSameHashEquals(this, other);
        const result = new HashSet<K & U>(this._hashCode, this._equals);
        for (const item of this) {
            if ((other as ReadonlySetLike<unknown>).has(item)) {
                result.add(item as K & U);
            }
        }
        return result;
    }

    difference<U>(other: ReadonlySetLike<U>): Set<K> {
        HashSet._assertSameHashEquals(this, other);
        const result = new HashSet<K>(this._hashCode, this._equals);
        for (const item of this) {
            if (!(other as ReadonlySetLike<unknown>).has(item)) {
                result.add(item);
            }
        }
        return result;
    }

    symmetricDifference<U>(other: ReadonlySetLike<U>): Set<K | U> {
        HashSet._assertSameHashEquals(this, other);
        const result = new HashSet<K | U>(
            this._hashCode as (key: K | U) => number,
            this._equals as (a: K | U, b: K | U) => boolean
        );
        for (const item of this) {
            if (!(other as ReadonlySetLike<unknown>).has(item)) {
                result.add(item);
            }
        }
        for (const item of other) {
            if (!(this as ReadonlySetLike<unknown>).has(item)) {
                result.add(item);
            }
        }
        return result;
    }

    isSubsetOf(other: ReadonlySetLike<unknown>): boolean {
        HashSet._assertSameHashEquals(this, other);
        for (const item of this) {
            if (!(other as ReadonlySetLike<unknown>).has(item)) {
                return false;
            }
        }
        return true;
    }

    isSupersetOf(other: ReadonlySetLike<unknown>): boolean {
        HashSet._assertSameHashEquals(this, other);
        return other.isSubsetOf(this);
    }

    isDisjointFrom(other: ReadonlySetLike<unknown>): boolean {
        HashSet._assertSameHashEquals(this, other);
        for (const item of this) {
            if ((other as ReadonlySetLike<unknown>).has(item)) {
                return false;
            }
        }
        for (const item of other) {
            if ((this as ReadonlySetLike<unknown>).has(item)) {
                return false;
            }
        }
        return true;
    }

    private static _assertSameHashEquals<K, U>(
        self: HashSet<K>,
        other: ReadonlySetLike<U>
    ): asserts other is HashSet<U> {
        if (!(
            other instanceof HashSet &&
            self._hashCode === other._hashCode &&
            self._equals === other._equals
        )) {
            throw new Error('Expected a HashSet instance with same hashCode and equals');
        }
    }
}
