import { TRADE_PORTS, type PortPoint } from './ports.js';
export { TRADE_PORTS };
export type { PortPoint };
export interface TradeRoute {
    readonly origin: PortPoint;
    readonly destination: PortPoint;
    readonly originMatched: boolean;
    readonly destinationMatched: boolean;
    readonly coordinates: readonly (readonly [number, number])[];
    readonly distanceKm?: number;
    readonly source: 'searoute' | 'schematic';
}
export declare function resolvePort(value: string | undefined): PortPoint | undefined;
/** Fallback only: a seaward quadratic curve when no precomputed route exists. */
export declare function buildRouteCoordinates(origin: PortPoint, destination: PortPoint, steps?: number): Array<readonly [number, number]>;
export declare function resolveRoute(origin: string | undefined, destination: string | undefined): TradeRoute;
export declare function routeBounds(route: TradeRoute): [[number, number], [number, number]];
export declare function pointAlongRoute(coordinates: readonly (readonly [number, number])[], t: number): [number, number];
