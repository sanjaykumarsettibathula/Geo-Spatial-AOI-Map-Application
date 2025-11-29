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
    dblclick(e) {
      if (!isDrawing) return;
      // Prevent the double click from adding a 3rd point in the same spot if click+dblclick fired rapidly
      // Just finish the polygon
      if (points.length >= 3) {
        onComplete(points);
        setPoints([]); // Reset after completion
      }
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
        <Marker key={i} position={p} interactive={false} opacity={0.8} icon={new Icon.Default({ iconSize: [10, 16], iconAnchor: [5, 16] })} />
      ))}
      
      {/* Dynamic Drawing Line - Shows the live path */}
      {points.length > 0 && (
        <Polygon 
            positions={currentPath} 
            pathOptions={{ 
                color: "#fde68a", // Light beige/yellow 
                weight: 3,
                opacity: 1,
                fillColor: "#fde68a", 
                fillOpacity: 0.1,
                dashArray: "10, 10", // Dashed line while drawing
                lineCap: "round",
                lineJoin: "round"
            }} 
        />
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
        
        {/* Native Leaflet Zoom Control - positioned to match screenshot (Top Right, but slightly offset) */}
        <ZoomControl position="topright" />
      </MapContainer>

      {/* Floating Drawing Toolbar (Right Side) */}
      <div className="absolute bottom-12 right-4 z-[1000] flex flex-col bg-white rounded-xl shadow-2xl overflow-hidden w-14 items-center py-2 gap-1 border border-gray-100">
          {/* Line Tool */}
          <TooltipTriggerComponent label="Draw Line">
             <div className="p-3 cursor-pointer hover:bg-orange-50 text-[#8f4f4f] transition-colors rounded-md">
                <Activity className="w-5 h-5 rotate-90 stroke-[1.5px]" />
             </div>
          </TooltipTriggerComponent>

           {/* Curve Tool */}
           <TooltipTriggerComponent label="Draw Curve">
             <div className="p-3 cursor-pointer hover:bg-orange-50 text-[#8f4f4f] transition-colors rounded-md">
                <Spline className="w-5 h-5 stroke-[1.5px]" />
             </div>
          </TooltipTriggerComponent>

          {/* Polygon Tool - ACTIVE */}
          <TooltipTriggerComponent label="Draw Polygon">
              <div 
                className={cn(
                    "p-3 cursor-pointer transition-colors relative rounded-md",
                    isDrawing ? "bg-orange-50 text-[#ea580c]" : "text-[#8f4f4f] hover:bg-orange-50"
                )}
                onClick={() => setIsDrawing(true)}
              >
                  <Pentagon className="w-5 h-5 stroke-[1.5px]" />
                  {isDrawing && (
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 w-1 h-1 bg-[#ea580c] rounded-full" />
                  )}
              </div>
          </TooltipTriggerComponent>
          
          <div className="w-8 h-px bg-gray-200 my-1" />

          {/* Cursor Tool */}
          <TooltipTriggerComponent label="Select">
            <div 
                className={cn(
                    "p-3 cursor-pointer transition-colors rounded-md",
                    !isDrawing ? "text-[#ea580c]" : "text-[#8f4f4f] hover:bg-orange-50"
                )}
                onClick={() => setIsDrawing(false)}
            >
                <MousePointer2 className="w-5 h-5 stroke-[1.5px]" />
            </div>
          </TooltipTriggerComponent>

           {/* Select Area Tool */}
           <TooltipTriggerComponent label="Select Area">
             <div className="p-3 cursor-pointer hover:bg-orange-50 text-[#8f4f4f] transition-colors rounded-md">
                <Scaling className="w-5 h-5 stroke-[1.5px]" />
            </div>
           </TooltipTriggerComponent>
      </div>
      
      {/* Helper Status Badge */}
      {isDrawing && (
         <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-black/80 text-white px-4 py-2 rounded-full shadow-lg animate-in fade-in slide-in-from-top-4 font-medium text-xs tracking-wide flex items-center gap-2 backdrop-blur-md border border-white/10">
            <div className="w-2 h-2 bg-[#ea580c] rounded-full animate-pulse" />
            <span>Click to place points • Double-click to finish</span>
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
        <TooltipContent side="left" className="bg-black text-white border-none text-xs">{label}</TooltipContent>
    </Tooltip>
);
