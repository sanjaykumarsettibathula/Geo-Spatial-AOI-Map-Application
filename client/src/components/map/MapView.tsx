import React, { useState, useRef, useEffect } from "react";
import { MapContainer, TileLayer, WMSTileLayer, ZoomControl, FeatureGroup, Polygon, Marker, useMapEvents, useMap } from "react-leaflet";
import { Icon, LatLng, type LatLngTuple } from "leaflet";
import { Layers, Map as MapIcon, MousePointer2, Trash2, Scaling, Activity, Spline, Pentagon, MousePointerClick, Move } from "lucide-react";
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
  const [mousePos, setMousePos] = useState<LatLng | null>(null);
  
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
    },
    mousemove(e) {
      if (isDrawing) {
        setMousePos(e.latlng);
      }
    }
  });

  // Render temporary lines/polygons while drawing
  if (!isDrawing) return null;

  // Combine fixed points with current mouse position for "rubber banding" effect
  const currentPath = mousePos && points.length > 0 ? [...points, mousePos] : points;

  return (
    <>
      {points.map((p, i) => (
        <Marker key={i} position={p} interactive={false} opacity={0.8} icon={new Icon.Default({ iconSize: [12, 20], iconAnchor: [6, 20] })} />
      ))}
      
      {/* Dynamic Drawing Line - Shows the live path */}
      {points.length > 0 && (
        <>
            <Polygon 
                positions={currentPath} 
                pathOptions={{ 
                    color: "#fde68a", // Light beige/yellow 
                    weight: 3,
                    opacity: 1,
                    fillColor: "#fde68a", 
                    fillOpacity: 0.2,
                    dashArray: "5, 10"
                }} 
            />
             {/* Also draw a polyline for the border to be clearer */}
        </>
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
      color: "#fde68a", // Light beige
      visible: true,
    };
    onAOICreated(newAOI);
    setIsDrawing(false);
  };

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden">
      <MapContainer
        center={defaultCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        zoomControl={false}
        className="w-full h-full z-0 cursor-crosshair"
        ref={mapRef}
        doubleClickZoom={false} // Disable double click zoom to allow double click for finishing polygon
      >
        {/* Base Layer: OpenStreetMap for reference (or could be blank if WMS covers everything) */}
        {/* <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        /> */}

        {/* WMS Layer: NRW DOP */}
        <WMSTileLayer
          url="https://www.wms.nrw.de/geobasis/wms_nw_dop"
          layers="nw_dop_rgb"
          format="image/png"
          transparent={true}
          attribution="Geobasis NRW"
          opacity={1}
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
              pathOptions={{ 
                  color: "#fef3c7", // Light beige border 
                  weight: 3,
                  opacity: 1,
                  fillColor: "transparent", 
                  fillOpacity: 0 
              }}
            />
          )
        ))}

        <ZoomControl position="topright" />
      </MapContainer>

      {/* Floating Drawing Toolbar (Right Side - Matches Screenshot) */}
      <div className="absolute bottom-8 right-4 z-[1000] flex flex-col bg-white rounded-lg shadow-xl overflow-hidden w-12 items-center py-2 gap-4">
          {/* Line Tool */}
          <TooltipTriggerComponent label="Draw Line">
             <div className="p-2 cursor-pointer hover:text-primary text-gray-400 transition-colors">
                <Activity className="w-5 h-5 rotate-90" />
             </div>
          </TooltipTriggerComponent>

           {/* Curve Tool */}
           <TooltipTriggerComponent label="Draw Curve">
             <div className="p-2 cursor-pointer hover:text-primary text-gray-400 transition-colors">
                <Spline className="w-5 h-5" />
             </div>
          </TooltipTriggerComponent>

          {/* Polygon Tool - ACTIVE for this demo */}
          <TooltipTriggerComponent label="Draw Polygon (Click points, Double click to finish)">
              <div 
                className={cn(
                    "p-2 cursor-pointer transition-colors relative",
                    isDrawing ? "text-primary" : "text-gray-400 hover:text-primary"
                )}
                onClick={() => setIsDrawing(true)}
              >
                  <Pentagon className="w-5 h-5" />
                  {isDrawing && (
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-primary rounded-l-full" />
                  )}
              </div>
          </TooltipTriggerComponent>
          
          <div className="w-8 h-px bg-gray-200" />

          {/* Cursor Tool */}
          <TooltipTriggerComponent label="Select / Move">
            <div 
                className={cn(
                    "p-2 cursor-pointer transition-colors",
                    !isDrawing ? "text-primary" : "text-gray-400 hover:text-primary"
                )}
                onClick={() => setIsDrawing(false)}
            >
                <MousePointer2 className="w-5 h-5" />
            </div>
          </TooltipTriggerComponent>

           {/* Select Area Tool */}
           <TooltipTriggerComponent label="Select Area">
             <div className="p-2 cursor-pointer hover:text-primary text-gray-400 transition-colors">
                <Scaling className="w-5 h-5" />
            </div>
           </TooltipTriggerComponent>
      </div>
      
      {/* Status Badge - Only show if drawing */}
      {isDrawing && (
         <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-black/80 text-white px-4 py-2 rounded-md shadow-lg animate-in fade-in slide-in-from-top-4 font-medium text-sm flex items-center gap-2 backdrop-blur-md border border-white/10">
            <span>Click to add points • Double-click to finish</span>
         </div>
      )}
    </div>
  );
}

// Helper for tooltips
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
const TooltipTriggerComponent = ({ children, label }: { children: React.ReactNode, label: string }) => (
    <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
);
