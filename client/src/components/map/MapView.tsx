import React, { useState, useRef, useEffect } from "react";
import { MapContainer, TileLayer, WMSTileLayer, ZoomControl, FeatureGroup, Polygon, Marker, useMapEvents, useMap } from "react-leaflet";
import { Icon, LatLng, type LatLngTuple } from "leaflet";
import { Layers, Map as MapIcon, MousePointer2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Fix Leaflet icon issues in React
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// @ts-ignore
delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Types
export interface AOI {
  id: string;
  name: string;
  points: LatLng[];
  color: string;
  visible: boolean;
}

interface MapViewProps {
  aois: AOI[];
  onAOICreated: (aoi: AOI) => void;
  isDrawing: boolean;
  setIsDrawing: (isDrawing: boolean) => void;
  center?: LatLngTuple; 
}

// Custom Map Controller to handle drawing clicks & View Changes
const MapController = ({ 
  isDrawing, 
  onComplete, 
  center 
}: { 
  isDrawing: boolean; 
  onComplete: (points: LatLng[]) => void;
  center?: LatLngTuple;
}) => {
  const map = useMap();
  const [points, setPoints] = useState<LatLng[]>([]);
  
  // Handle Center Changes (FlyTo)
  useEffect(() => {
    if (center) {
      map.flyTo(center, 14, { duration: 1.5 });
    }
  }, [center, map]);

  useMapEvents({
    click(e) {
      if (!isDrawing) return;
      setPoints((prev) => [...prev, e.latlng]);
    },
    dblclick() {
      if (!isDrawing || points.length < 3) return;
      onComplete(points);
      setPoints([]); // Reset after completion
    }
  });

  // Render temporary lines/polygons while drawing
  if (!isDrawing || points.length === 0) return null;

  return (
    <>
      {points.map((p, i) => (
        <Marker key={i} position={p} interactive={false} opacity={0.6} />
      ))}
      {points.length > 1 && (
        <Polygon positions={points} pathOptions={{ color: "#ea580c", dashArray: "5, 10", fillOpacity: 0.1 }} />
      )}
    </>
  );
};

export default function MapView({ aois, onAOICreated, isDrawing, setIsDrawing, center }: MapViewProps) {
  const mapRef = useRef<any>(null);

  // Default position: NRW Germany (as per WMS service)
  const defaultCenter: LatLngTuple = [50.9375, 6.9603]; // Cologne
  const zoom = 13;

  const handleDrawingComplete = (points: LatLng[]) => {
    const newAOI: AOI = {
      id: crypto.randomUUID(),
      name: `Area ${aois.length + 1}`,
      points: points,
      color: "#ea580c",
      visible: true,
    };
    onAOICreated(newAOI);
    setIsDrawing(false);
  };

  return (
    <div className="relative w-full h-full bg-slate-100 overflow-hidden">
      <MapContainer
        center={defaultCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        zoomControl={false}
        className="w-full h-full z-0"
        ref={mapRef}
      >
        {/* Base Layer: OpenStreetMap for reference (or could be blank if WMS covers everything) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {/* WMS Layer: NRW DOP */}
        <WMSTileLayer
          url="https://www.wms.nrw.de/geobasis/wms_nw_dop"
          layers="nw_dop_rgb"
          format="image/png"
          transparent={true}
          attribution="Geobasis NRW"
          opacity={0.9}
        />

        {/* Map Logic Controller */}
        <MapController 
          isDrawing={isDrawing} 
          onComplete={handleDrawingComplete} 
          center={center}
        />

        {/* Render Existing AOIs */}
        {aois.map((aoi) => (
          aoi.visible && (
            <Polygon
              key={aoi.id}
              positions={aoi.points}
              pathOptions={{ color: aoi.color, fillColor: aoi.color, fillOpacity: 0.2, weight: 2 }}
            />
          )
        ))}

        <ZoomControl position="topleft" />
      </MapContainer>

      {/* Map Overlay Controls */}
      <div className="absolute top-4 left-14 z-[1000] flex flex-col gap-2">
         <div className="bg-white p-2 rounded-md shadow-md border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
            <MapIcon className="w-5 h-5 text-gray-700" />
         </div>
         <div className="bg-white p-2 rounded-md shadow-md border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
            <Layers className="w-5 h-5 text-gray-700" />
         </div>
      </div>
      
      {/* Status Badge */}
      {isDrawing && (
         <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-primary text-primary-foreground px-4 py-2 rounded-full shadow-lg animate-in fade-in slide-in-from-top-4 font-medium text-sm border border-orange-600 flex items-center gap-2">
            <MousePointer2 className="w-4 h-4" />
            <span>Drawing Mode Active: Click map to add points, Double-click to finish</span>
         </div>
      )}
    </div>
  );
}
