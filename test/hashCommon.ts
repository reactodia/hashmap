import { hashTuple } from '../src/hashCode.js';

export interface Edge {
    readonly from: string;
    readonly to: string;
    readonly type: number;
}

export function hashEdge(value: Edge): number {
    return hashTuple(value.from, value.to, value.type);
}

export function equalEdges(a: Edge, b: Edge): boolean {
    return (
        a.from === b.from &&
        a.to === b.to &&
        a.type === b.type
    );
}

export function compareEdges(a: Edge, b: Edge): number {
    let result = (
        a.from < b.from ? -1 :
        a.from > b.from ? 1 :
        0
    );
    if (result !== 0) {
        return result;
    }
    result = (
        a.to < b.to ? -1 :
        a.to > b.to ? 1 :
        0
    );
    if (result !== 0) {
        return result;
    }
    return (
        a.type < b.type ? -1 :
        a.type > b.type ? 1 :
        0
    );
}

export interface Vector {
    readonly x: number;
    readonly y: number;
}

export function hashVector(v: Vector) {
    return hashTuple(v.x, v.y);
}

export function equalVectors(a: Vector, b: Vector): boolean {
    return a.x === b.x && a.y === b.y;
}
