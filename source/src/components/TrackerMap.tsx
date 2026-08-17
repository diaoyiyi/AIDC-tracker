import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { projects, type Project, type Phase } from '@/data/projects';

// 券商汇报配色（参考用户 HTML）：主蓝 #0070C0 / 浅蓝 #1BA0E3 / 黄 #FFC91A / 暖橙 #E7B482 / 灰 #BFBFBF
export const PHASE_COLORS: Record<Phase, string> = {
  0: '#BFBFBF',
  1: '#E7B482',
  2: '#FFC91A',
  3: '#1BA0E3',
  4: '#0070C0',
};

// 底图：高德栅格瓦片（国内网络可达；境外区域坐标无偏移，满足美国站点定位）
const RASTER_STYLE = {
  version: 8,
  sources: {
    amap: {
      type: 'raster',
      tiles: [1, 2, 3, 4].map(
        (i) => `https://webrd0${i}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}`,
      ),
      tileSize: 256,
      attribution: '© 高德地图 AutoNavi',
    },
  },
  layers: [{ id: 'amap', type: 'raster', source: 'amap' }],
} as unknown as maplibregl.StyleSpecification;

interface Props {
  selectedId: string | null;
  onSelect: (p: Project) => void;
  visibleIds?: string[] | null; // null/undefined = 全部显示
}

export default function TrackerMap({ selectedId, onSelect, visibleIds }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Record<string, { marker: maplibregl.Marker; el: HTMLDivElement }>>({});
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: RASTER_STYLE,
      center: [-96, 37.5],
      zoom: 3.6,
      attributionControl: { compact: true },
    });
    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    mapRef.current = map;
    (window as unknown as { __map?: maplibregl.Map }).__map = map;

    projects.forEach((p) => {
      const el = document.createElement('div');
      // 外层交给 MapLibre 定位（不得设置 transform），圆点样式放内层
      const dot = document.createElement('div');
      const size = p.plannedMW && p.plannedMW >= 2000 ? 22 : p.plannedMW && p.plannedMW >= 1000 ? 18 : 14;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.borderRadius = '50%';
      dot.style.background = PHASE_COLORS[p.phase];
      dot.style.border = '2px solid #ffffff';
      dot.style.cursor = 'pointer';
      dot.style.boxShadow = '0 1px 4px rgba(0,32,96,0.45)';
      dot.title = p.name;
      el.appendChild(dot);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectRef.current(p);
      });
      const marker = new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map);
      markersRef.current[p.id] = { marker, el: dot };
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, { el }]) => {
      const visible = !visibleIds || visibleIds.includes(id);
      el.style.display = visible ? 'block' : 'none';
      el.style.transform = id === selectedId ? 'scale(1.5)' : 'scale(1)';
      el.style.zIndex = id === selectedId ? '10' : '1';
      el.style.outline = id === selectedId ? '2px solid #C00000' : 'none';
    });
    if (selectedId && mapRef.current) {
      const p = projects.find((x) => x.id === selectedId);
      if (p) mapRef.current.flyTo({ center: [p.lng, p.lat], zoom: 5.5, speed: 1.4 });
    }
  }, [selectedId, visibleIds]);

  return <div ref={containerRef} className="h-full w-full" />;
}
