export interface PortPoint {
    readonly id: string;
    readonly name: string;
    readonly en: string;
    readonly country: 'CN' | 'KR';
    readonly lon: number;
    readonly lat: number;
    readonly aliases: readonly string[];
}
/**
 * Port coordinates follow the NGA World Port Index (Pub. 150) where a matching
 * port exists; Shenzhen uses the Yantian container terminal. The catalog is
 * intentionally small because the route table is precomputed for every pair.
 */
export declare const TRADE_PORTS: readonly PortPoint[];
