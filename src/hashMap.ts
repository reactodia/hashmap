/**
 * Represents a read-only hash map data structure that can be cloned.
 */
export interface ReadonlyHashMap<K, V> extends ReadonlyMap<K, V> {
    /**
     * Creates a mutable copy of this map with the same hash
     * and equality functions.
     */
    clone(): HashMap<K, V>;
}

/**
 * Hash map data structure with custom hash and equality functions
 * to use arbitrary composite keys.
 *
 * @example
 * ```
 * type Edge = { from: string; to: string };
 * const hash = (e: Edge) => hashTuple(e.from, e.to);
 * const equals = (a: Edge, b: Edge) =>
 *     a.from === b.from && a.to === b.to;
 * 
 * const map = new HashMap<Edge, number>(hash, equals);
 * // Set value for the key
 * map.set({ from: 'A', to: 'B' }, 10);
 * // Update value for an equal key with a different object identity
 * map.set({ from: 'A', to: 'B' }, 20);
 * // Delete entry for an equal key with a different object identity
 * map.delete({ from: 'A', to: 'B' });
 * ```
 */
export class HashMap<K, V> implements Map<K, V>, ReadonlyMap<K, V> {
    private readonly _keys = new Map<number, K[]>();
    private readonly _map = new Map<K, V>();

    [Symbol.toStringTag] = 'HashMap';

    constructor(
        private readonly _hashKey: (key: K) => number,
        private readonly _equalKeys: (k1: K, k2: K) => boolean,
        entries?: Iterable<readonly [K, V]> | null
    ) {
        if (entries) {
            for (const [key, value] of entries) {
                this.set(key, value);
            }
        }
    }

    get size(): number {
        return this._map.size;
    }

    has(key: K): boolean {
        const {_hashKey, _equalKeys} = this;
        const bucket = this._keys.get(_hashKey(key));
        if (bucket) {
            for (const storedKey of bucket) {
                if (_equalKeys(storedKey, key)) {
                    return true;
                }
            }
        }
        return false;
    }

    get(key: K): V | undefined {
        const {_hashKey, _equalKeys} = this;
        const bucket = this._keys.get(_hashKey(key));
        if (bucket) {
            for (const storedKey of bucket) {
                if (_equalKeys(storedKey, key)) {
                    return this._map.get(storedKey);
                }
            }
        }
        return undefined;
    }

    getOrInsert(key: K, defaultValue: V): V {
        if (this.has(key)) {
            return this.get(key)!;
        }
        this.set(key, defaultValue);
        return defaultValue;
    }

    getOrInsertComputed(key: K, callback: (key: K) => V): V {
        if (this.has(key)) {
            return this.get(key)!;
        }
        const insertedValue = callback(key);
        this.set(key, insertedValue);
        return insertedValue;
    }

    set(key: K, value: V): this {
        const {_hashKey, _equalKeys} = this;
        const hash = _hashKey(key);
        let bucket = this._keys.get(hash);
        if (!bucket) {
            bucket = [key];
            this._keys.set(hash, bucket);
            this._map.set(key, value);
        } else {
            let index = -1;
            for (let i = 0; i < bucket.length; i++) {
                if (_equalKeys(bucket[i], key)) {
                    index = i;
                    break;
                }
            }
            if (index >= 0) {
                this._map.set(bucket[index], value);
            } else {
                bucket.push(key);
                this._map.set(key, value);
            }
        }
        return this;
    }

    delete(key: K): boolean {
        const {_hashKey, _equalKeys} = this;
        const hash = _hashKey(key);
        const bucket = this._keys.get(hash);
        if (bucket) {
            for (let i = 0; i < bucket.length; i++) {
                if (_equalKeys(bucket[i], key)) {
                    const [storedKey] = bucket.splice(i, 1);
                    this._map.delete(storedKey);
                    if (bucket.length === 0) {
                        this._keys.delete(hash);
                    }
                    return true;
                }
            }
        }
        return false;
    }

    clear(): void {
        this._keys.clear();
        this._map.clear();
    }

    clone(): HashMap<K, V> {
        return new HashMap<K, V>(this._hashKey, this._equalKeys, this);
    }

    forEach(callback: (value: V, key: K, map: Map<K, V>) => void): void {
        for (const [key, value] of this) {
            callback(value, key, this);
        }
    }

    keys(): MapIterator<K> {
        return this._map.keys();
    }

    values(): MapIterator<V> {
        return this._map.values();
    }

    entries(): MapIterator<[K, V]> {
        return this._map.entries();
    }

    [Symbol.iterator](): MapIterator<[K, V]> {
        return this.entries();
    }
}
