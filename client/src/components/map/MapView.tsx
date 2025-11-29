import React, { useState, useRef, useEffect } from "react";
import { MapContainer, WMSTileLayer, ZoomControl, Polygon, Marker, useMapEvents, useMap } from "react-leaflet";
import { Icon, LatLng, type LatLngTuple } from "leaflet";
import { Activity, Spline, Pentagon, MousePointer2, ExternalLink } from "lucide-react";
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
  iconSize: [12, 20],
  iconAnchor: [6, 20]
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
      // Add point
      setPoints((prev) => [...prev, e.latlng]);
    },
    dblclick(e) {
      if (!isDrawing) return;
      map.doubleClickZoom.disable(); // Ensure zoom doesn't happen
      
      // If we have enough points, finish
      if (points.length >= 3) {
        onComplete(points);
        setPoints([]);
        setMousePos(null);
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
        <Marker key={i} position={p} interactive={false} opacity={0.8} />
      ))}
      
      {/* Dynamic Drawing Line - Shows the live path */}
      {points.length > 0 && (
        <Polygon 
            positions={currentPath} 
            pathOptions={{ 
                color: "#fde68a", // Light beige/yellow 
                weight: 2,
                opacity: 1,
                fillColor: "#fde68a", 
                fillOpacity: 0.2,
                dashArray: "5, 5", // Dashed line while drawing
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
        doubleClickZoom={false}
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
        
        {/* Native Leaflet Zoom Control */}
        <ZoomControl position="topright" />
      </MapContainer>

      {/* Floating Drawing Toolbar (Right Side) - Pixel Perfect Match to Image */}
      <div className="absolute bottom-24 right-4 z-[1000] flex flex-col bg-white rounded-2xl shadow-xl w-12 items-center py-4 gap-4 select-none">
          
          {/* Line Tool */}
          <TooltipTriggerComponent label="Draw Line">
             <div className="p-1 cursor-pointer hover:text-[#8f4f4f] text-[#5c3a3a] transition-colors">
                <Activity className="w-6 h-6 rotate-90 stroke-[1.5px]" />
             </div>
          </TooltipTriggerComponent>

           {/* Curve Tool */}
           <TooltipTriggerComponent label="Draw Curve">
             <div className="p-1 cursor-pointer hover:text-[#8f4f4f] text-[#5c3a3a] transition-colors">
                <Spline className="w-6 h-6 stroke-[1.5px]" />
             </div>
          </TooltipTriggerComponent>

          {/* Polygon Tool - ACTIVE */}
          <TooltipTriggerComponent label="Draw Polygon">
              <div 
                className={cn(
                    "p-1 cursor-pointer transition-colors relative",
                    isDrawing ? "text-[#ea580c]" : "text-[#5c3a3a] hover:text-[#8f4f4f]"
                )}
                onClick={() => setIsDrawing(true)}
              >
                  <Pentagon className="w-6 h-6 stroke-[1.5px]" />
                  {/* Active Indicator Dot if needed, but image doesn't show one explicitly, just color change usually */}
              </div>
          </TooltipTriggerComponent>
          
          {/* Divider */}
          <div className="w-6 h-px bg-gray-200 my-1" />

          {/* Cursor Tool */}
          <TooltipTriggerComponent label="Select">
            <div 
                className={cn(
                    "p-1 cursor-pointer transition-colors",
                    !isDrawing ? "text-[#ea580c]" : "text-[#5c3a3a] hover:text-[#8f4f4f]"
                )}
                onClick={() => setIsDrawing(false)}
            >
                <MousePointer2 className="w-6 h-6 stroke-[1.5px]" />
            </div>
          </TooltipTriggerComponent>

           {/* External Link / Export / Fit Tool */}
           <TooltipTriggerComponent label="Export / Fit">
             <div className="p-1 cursor-pointer hover:text-[#8f4f4f] text-[#5c3a3a] transition-colors">
                <ExternalLink className="w-6 h-6 stroke-[1.5px]" />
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
