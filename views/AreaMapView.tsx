
import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, MapPin, Navigation, Plus, Check, X } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Area } from '../types';

const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapController = ({ center, isLocked }: { center: [number, number], isLocked: boolean }) => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => { map.invalidateSize(); }, 300);
    return () => clearTimeout(timer);
  }, [map]);
  useEffect(() => { if (isLocked) { map.setView(center, map.getZoom()); } }, [center, isLocked, map]);
  return null;
};

const AreaMapView: React.FC<{ store: any }> = ({ store }) => {
  const { areas, addArea, activeSession, startSession, endSession } = store;
  const [duration, setDuration] = useState('00:00:00');
  const [currentPos, setCurrentPos] = useState<[number, number]>([-23.5505, -46.6333]);
  const [isLocked, setIsLocked] = useState(true);
  const [isAddingArea, setIsAddingArea] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const watchId = useRef<number | null>(null);

  useEffect(() => {
    let interval: any;
    if (activeSession) {
      interval = setInterval(() => {
        const diff = new Date().getTime() - new Date(activeSession.startTime).getTime();
        const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
        const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
        const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        setDuration(`${h}:${m}:${s}`);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeSession]);

  useEffect(() => {
    if (navigator.geolocation) {
      watchId.current = navigator.geolocation.watchPosition(
        (pos) => { setCurrentPos([pos.coords.latitude, pos.coords.longitude]); setGpsError(null); },
        (err) => setGpsError(err.code === 1 ? "GPS Desativado" : "Erro GPS"),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }
    return () => { if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current); };
  }, []);

  const handleCreateArea = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addArea(formData.get('name') as string, Number(formData.get('goal')), currentPos[0], currentPos[1]);
    setIsAddingArea(false);
  };

  const createAreaIcon = (color: string) => L.divIcon({
    html: `<div style="background-color: ${color}; width: 34px; height: 34px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
    className: '', iconSize: [34, 34], iconAnchor: [17, 17]
  });

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-4 py-3 bg-white border-b flex items-center justify-between sticky top-0 z-[1001]">
        <h2 className="text-lg font-black text-gray-800">Rotas PAP</h2>
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${activeSession ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
          <span className="text-[10px] font-black text-gray-400 uppercase">{activeSession ? 'Em Jornada' : 'Offline'}</span>
        </div>
      </div>

      <div className="relative w-full h-[400px] sm:h-[500px] bg-gray-200">
        <MapContainer center={currentPos} zoom={16} scrollWheelZoom={true} attributionControl={false} style={{ height: '100%', width: '100%' }} onDragstart={() => setIsLocked(false)}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapController center={currentPos} isLocked={isLocked} />
          {areas.map((a: Area) => a.lat && a.lng && (
            <Marker key={a.id} position={[a.lat, a.lng]} icon={createAreaIcon(a.totalFaturado >= a.goal ? '#10b981' : '#3b82f6')}>
              <Popup><div className="p-1 font-bold text-xs">{a.name}<br/>R$ {a.totalFaturado.toFixed(2)}</div></Popup>
            </Marker>
          ))}
          <Marker position={currentPos} icon={L.divIcon({ html: `<div class="relative w-6 h-6"><div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-30"></div><div class="absolute inset-1.5 bg-blue-600 border-2 border-white rounded-full shadow-lg"></div></div>`, className: '', iconSize: [24, 24], iconAnchor: [12, 12] })} />
        </MapContainer>
        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
          <button onClick={() => setIsAddingArea(true)} className="bg-emerald-600 text-white p-3 rounded-xl shadow-xl border-2 border-white active:scale-95 transition-all"><Plus size={20} /></button>
          <button onClick={() => setIsLocked(true)} className={`p-3 rounded-xl shadow-xl border-2 transition-all ${isLocked ? 'bg-blue-600 text-white border-white' : 'bg-white text-blue-600 border-gray-100'}`}><Navigation size={20} /></button>
        </div>
      </div>

      <div className="p-4 space-y-4 pb-24">
        {activeSession ? (
          <div className="bg-white p-6 rounded-[2rem] border shadow-sm flex items-center justify-between">
            <div><p className="text-[10px] font-black text-gray-400 uppercase">Tempo</p><p className="text-2xl font-black text-gray-800 font-mono">{duration}</p></div>
            <button onClick={endSession} className="bg-rose-600 text-white px-8 py-4 rounded-2xl font-black shadow-lg">PARAR</button>
          </div>
        ) : (
          <button onClick={() => { setIsLocked(true); startSession(currentPos[0], currentPos[1]); }} className="w-full bg-emerald-600 text-white py-6 rounded-[2rem] font-black text-xl shadow-2xl flex items-center justify-center gap-3">
            <Play size={24} fill="currentColor" /> INICIAR JORNADA
          </button>
        )}
      </div>

      {isAddingArea && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[2000] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-xl font-black mb-6">Novo Local</h3>
            <form onSubmit={handleCreateArea} className="space-y-4">
              <input required name="name" className="w-full bg-gray-50 p-4 rounded-xl font-bold" placeholder="Nome da Área" />
              <input required name="goal" type="number" className="w-full bg-gray-50 p-4 rounded-xl font-bold" placeholder="Meta R$" />
              <div className="flex gap-4"><button type="button" onClick={() => setIsAddingArea(false)} className="flex-1 font-bold text-gray-400">Voltar</button><button type="submit" className="flex-1 bg-emerald-600 text-white p-4 rounded-xl font-black">SALVAR</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AreaMapView;
