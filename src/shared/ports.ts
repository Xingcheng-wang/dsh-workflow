export interface PortPoint {
  readonly id: string
  readonly name: string
  readonly en: string
  readonly country: 'CN' | 'KR'
  readonly lon: number
  readonly lat: number
  readonly aliases: readonly string[]
}

/**
 * Port coordinates follow the NGA World Port Index (Pub. 150) where a matching
 * port exists; Shenzhen uses the Yantian container terminal. The catalog is
 * intentionally small because the route table is precomputed for every pair.
 */
export const TRADE_PORTS: readonly PortPoint[] = [
  { id: 'shanghai', name: '上海', en: 'Shanghai', country: 'CN', lon: 121.5000, lat: 31.2167, aliases: ['上海', '上海港', 'shanghai'] },
  { id: 'ningbo', name: '宁波', en: 'Ningbo', country: 'CN', lon: 121.5500, lat: 29.8833, aliases: ['宁波', '宁波舟山', '舟山', 'ningbo', 'zhoushan'] },
  { id: 'qingdao', name: '青岛', en: 'Qingdao', country: 'CN', lon: 120.2667, lat: 36.0333, aliases: ['青岛', '青岛港', 'qingdao'] },
  { id: 'tianjin', name: '天津', en: 'Tianjin', country: 'CN', lon: 117.8333, lat: 38.9667, aliases: ['天津', '天津港', '新港', 'tianjin', 'xingang'] },
  { id: 'dalian', name: '大连', en: 'Dalian', country: 'CN', lon: 121.6667, lat: 38.9167, aliases: ['大连', '大连港', 'dalian'] },
  { id: 'xiamen', name: '厦门', en: 'Xiamen', country: 'CN', lon: 118.0667, lat: 24.4500, aliases: ['厦门', '厦门港', 'xiamen'] },
  { id: 'shenzhen', name: '深圳', en: 'Shenzhen', country: 'CN', lon: 113.8667, lat: 22.4667, aliases: ['深圳', '蛇口', '深圳蛇口', 'shenzhen', 'shekou'] },
  { id: 'yantian', name: '盐田', en: 'Yantian', country: 'CN', lon: 114.2667, lat: 22.5833, aliases: ['盐田', 'yantian'] },
  { id: 'guangzhou', name: '广州', en: 'Guangzhou', country: 'CN', lon: 113.2333, lat: 23.1167, aliases: ['广州', '南沙', 'guangzhou', 'nansha'] },
  { id: 'yantai', name: '烟台', en: 'Yantai', country: 'CN', lon: 121.4500, lat: 37.5500, aliases: ['烟台', 'yantai'] },
  { id: 'lianyungang', name: '连云港', en: 'Lianyungang', country: 'CN', lon: 119.4500, lat: 34.7333, aliases: ['连云港', 'lianyungang'] },
  { id: 'busan', name: '釜山', en: 'Busan', country: 'KR', lon: 129.0333, lat: 35.1000, aliases: ['釜山', '釜山港', 'busan', 'pusan'] },
  { id: 'incheon', name: '仁川', en: 'Incheon', country: 'KR', lon: 126.6167, lat: 37.4667, aliases: ['仁川', 'incheon'] },
  { id: 'gwangyang', name: '光阳', en: 'Gwangyang', country: 'KR', lon: 127.8000, lat: 34.8500, aliases: ['光阳', 'gwangyang'] },
  { id: 'ulsan', name: '蔚山', en: 'Ulsan', country: 'KR', lon: 129.4000, lat: 35.4500, aliases: ['蔚山', 'ulsan'] },
  { id: 'pyeongtaek', name: '平泽', en: 'Pyeongtaek', country: 'KR', lon: 126.8000, lat: 37.0000, aliases: ['平泽', 'pyeongtaek'] },
  { id: 'gunsan', name: '群山', en: 'Gunsan', country: 'KR', lon: 126.6167, lat: 35.9833, aliases: ['群山', 'gunsan'] },
  { id: 'mokpo', name: '木浦', en: 'Mokpo', country: 'KR', lon: 126.3833, lat: 34.7833, aliases: ['木浦', 'mokpo'] },
  { id: 'jeju', name: '济州', en: 'Jeju', country: 'KR', lon: 126.5333, lat: 33.5167, aliases: ['济州', 'jeju'] },
]
