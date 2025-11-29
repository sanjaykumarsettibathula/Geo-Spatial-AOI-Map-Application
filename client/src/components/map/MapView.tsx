import React, { useState, useRef, useEffect, useMemo } from "react";
import { MapContainer, WMSTileLayer, ZoomControl, Polygon, Marker, useMapEvents, useMap } from "react-leaflet";
import { Icon, LatLng, type LatLngTuple } from "leaflet";
import { Activity, Spline, Pentagon, MousePointer2, BoxSelect, X, Move } from "lucide-react";
import { cn } from "@/lib/utils";

// Fix Leaflet icon issues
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
  onAOIUpdate: (aoi: AOI) => void;
  onAOIDelete: (id: string) => void;
  isDrawing: boolean;
  setIsDrawing: (isDrawing: boolean) => void;
  center?: LatLngTuple; 
}

// --- CONTROLLERS ---

// Drawing Controller
const DrawingController = ({ isDrawing, onComplete }: { isDrawing: boolean; onComplete: (points: LatLng[]) => void }) => {
  const [points, setPoints] = useState<LatLng[]>([]);
  const [mousePos, setMousePos] = useState<LatLng | null>(null);
  const map = useMap();

  useMapEvents({
    click(e) {
      if (!isDrawing) return;
      setPoints((prev) => [...prev, e.latlng]);
    },
    dblclick(e) {
      if (!isDrawing) return;
      map.doubleClickZoom.disable();
      if (points.length >= 3) {
        onComplete(points);
        setPoints([]);
        setMousePos(null);
      }
    },
    mousemove(e) {
      if (isDrawing) setMousePos(e.latlng);
    }
  });

  if (!isDrawing) return null;

  const currentPath = mousePos && points.length > 0 ? [...points, mousePos] : points;

  return (
    <>
      {points.map((p, i) => (
        <Marker key={i} position={p} interactive={false} opacity={0.8} />
      ))}
      {points.length > 0 && (
        <Polygon 
            positions={currentPath} 
            pathOptions={{ 
                color: "#fde68a", 
                weight: 2, 
                opacity: 1, 
                fillColor: "#fde68a", 
                fillOpacity: 0.2, 
                dashArray: "5, 5" 
            }} 
        />
      )}
    </>
  );
};

// Edit Controller (Handles vertex dragging)
const EditController = ({ 
  isEditing, 
  aois, 
  onUpdate 
}: { 
  isEditing: boolean; 
  aois: AOI[]; 
  onUpdate: (aoi: AOI) => void 
}) => {
  
  const eventHandlers = (aoi: AOI, index: number) => ({
    dragend(e: any) {
      const marker = e.target;
      const newLatLng = marker.getLatLng();
      const newPoints = [...aoi.points];
      newPoints[index] = newLatLng;
      onUpdate({ ...aoi, points: newPoints });
    },
  });

  if (!isEditing) return null;

  return (
    <>
      {aois.filter(a => a.visible).map((aoi) => (
        aoi.points.map((p, i) => (
          <Marker 
            key={`${aoi.id}-${i}`} 
            position={p} 
            draggable={true} 
            eventHandlers={eventHandlers(aoi, i)}
            icon={new Icon.Default({ iconSize: [10, 16], iconAnchor: [5, 16] })} // Smaller icons for editing handles
            opacity={0.8}
          />
        ))
      ))}
    </>
  );
};


// --- MAIN COMPONENT ---

export default function MapView({ aois, onAOICreated, onAOIUpdate, onAOIDelete, isDrawing, setIsDrawing, center }: MapViewProps) {
  const mapRef = useRef<any>(null);
  const map = useRef<any>(null);
  
  // Tools State
  const [activeTool, setActiveTool] = useState<'none' | 'draw' | 'edit' | 'erase' | 'select'>('none');

  // Sync external `isDrawing` prop with local tool state
  useEffect(() => {
    if (isDrawing && activeTool !== 'draw') setActiveTool('draw');
    if (!isDrawing && activeTool === 'draw') setActiveTool('none');
  }, [isDrawing]);

  // Handle Tool Switching
  const setTool = (tool: 'none' | 'draw' | 'edit' | 'erase' | 'select') => {
    setActiveTool(tool);
    setIsDrawing(tool === 'draw');
  };

  const defaultCenter: LatLngTuple = [50.9375, 6.9603]; // Cologne
  const zoom = 13;

  // Fly to center if it changes
  const FlyToCenter = () => {
      const mapInstance = useMap();
      useEffect(() => {
        if (center) mapInstance.flyTo(center, 14, { duration: 1.5 });
      }, [center, mapInstance]);
      return null;
  };

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden">
      <MapContainer
        center={defaultCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        zoomControl={false}
        className={cn("w-full h-full z-0", activeTool === 'erase' ? "cursor-not-allowed" : "cursor-crosshair")}
        ref={mapRef}
        doubleClickZoom={false}
      >
        <WMSTileLayer
          url="https://www.wms.nrw.de/geobasis/wms_nw_dop"
          layers="nw_dop_rgb"
          format="image/png"
          transparent={true}
          attribution="Geobasis NRW"
          opacity={1}
        />
        
        <FlyToCenter />

        {/* Controllers */}
        <DrawingController 
            isDrawing={activeTool === 'draw'} 
            onComplete={(points) => {
                const newAOI = {
                    id: crypto.randomUUID(),
                    name: `Area ${aois.length + 1}`,
                    points: points,
                    color: "#fde68a",
                    visible: true,
                };
                onAOICreated(newAOI);
                setTool('none'); // Exit draw mode after finishing
            }} 
        />
        
        <EditController 
            isEditing={activeTool === 'edit'} 
            aois={aois} 
            onUpdate={onAOIUpdate} 
        />

        {/* Render AOIs */}
        {aois.map((aoi) => (
          aoi.visible && (
            <Polygon
              key={aoi.id}
              positions={aoi.points}
              pathOptions={{ 
                  color: activeTool === 'erase' ? "#ef4444" : "#fef3c7", 
                  weight: 3,
                  opacity: 1,
                  fillColor: activeTool === 'erase' ? "#ef4444" : "transparent", 
                  fillOpacity: activeTool === 'erase' ? 0.2 : 0 
              }}
              eventHandlers={{
                  click: () => {
                      if (activeTool === 'erase') {
                          onAOIDelete(aoi.id);
                      }
                  }
              }}
            />
          )
        ))}
        
        <ZoomControl position="topright" />
      </MapContainer>

      {/* --- TOOLBAR --- */}
      <div className="absolute bottom-24 right-4 z-[1000] flex flex-col bg-white rounded-2xl shadow-xl w-14 items-center py-4 gap-2 select-none border border-gray-100">
          
          {/* 1. Create Vector Shape (Draw) */}
          <TooltipTriggerComponent label="Create Vector Shape (Draw)">
             <div 
                className={cn(
                    "p-2 cursor-pointer transition-colors rounded-md",
                    activeTool === 'draw' ? "text-[#ea580c] bg-orange-50" : "text-[#5c3a3a] hover:text-[#8f4f4f]"
                )}
                onClick={() => setTool('draw')}
             >
                <Activity className="w-6 h-6 rotate-90 stroke-[1.5px]" />
             </div>
          </TooltipTriggerComponent>

           {/* 2. Adjust Shape (Edit) */}
           <TooltipTriggerComponent label="Adjust Shape">
             <div 
                className={cn(
                    "p-2 cursor-pointer transition-colors rounded-md",
                    activeTool === 'edit' ? "text-[#ea580c] bg-orange-50" : "text-[#5c3a3a] hover:text-[#8f4f4f]"
                )}
                onClick={() => setTool(activeTool === 'edit' ? 'none' : 'edit')}
             >
                <Spline className="w-6 h-6 stroke-[1.5px]" />
             </div>
          </TooltipTriggerComponent>

          {/* 3. Erase Shape */}
          <TooltipTriggerComponent label="Erase Shape">
              <div 
                className={cn(
                    "p-2 cursor-pointer transition-colors rounded-md",
                    activeTool === 'erase' ? "text-[#ef4444] bg-red-50" : "text-[#5c3a3a] hover:text-[#8f4f4f]"
                )}
                onClick={() => setTool(activeTool === 'erase' ? 'none' : 'erase')}
              >
                  <div className="relative">
                    <Pentagon className="w-6 h-6 stroke-[1.5px]" />
                    <X className="w-3 h-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 stroke-[2px]" />
                  </div>
              </div>
          </TooltipTriggerComponent>
          
          <div className="w-8 h-px bg-gray-200 my-1" />

          {/* 4. Cursor / Select */}
          <TooltipTriggerComponent label="Select / Move">
            <div 
                className={cn(
                    "p-2 cursor-pointer transition-colors rounded-md",
                    activeTool === 'select' || activeTool === 'none' ? "text-[#ea580c]" : "text-[#5c3a3a] hover:text-[#8f4f4f]"
                )}
                onClick={() => setTool('none')}
            >
                <MousePointer2 className="w-6 h-6 stroke-[1.5px]" />
            </div>
          </TooltipTriggerComponent>

           {/* 5. Box Select (Visual placeholder for now) */}
           <TooltipTriggerComponent label="Box Select">
             <div className="p-2 cursor-pointer hover:text-[#8f4f4f] text-[#5c3a3a] transition-colors">
                <BoxSelect className="w-6 h-6 stroke-[1.5px]" />
            </div>
           </TooltipTriggerComponent>
      </div>
      
      {/* Helper Status Badge */}
      {activeTool === 'draw' && (
         <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-black/80 text-white px-4 py-2 rounded-full shadow-lg animate-in fade-in slide-in-from-top-4 font-medium text-xs tracking-wide flex items-center gap-2 backdrop-blur-md border border-white/10">
            <div className="w-2 h-2 bg-[#ea580c] rounded-full animate-pulse" />
            <span>Drawing Mode: Click to add points • Double-click to finish</span>
         </div>
      )}
      {activeTool === 'edit' && (
         <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-black/80 text-white px-4 py-2 rounded-full shadow-lg animate-in fade-in slide-in-from-top-4 font-medium text-xs tracking-wide flex items-center gap-2 backdrop-blur-md border border-white/10">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <span>Edit Mode: Drag points to adjust shapes</span>
         </div>
      )}
      {activeTool === 'erase' && (
         <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-red-900/90 text-white px-4 py-2 rounded-full shadow-lg animate-in fade-in slide-in-from-top-4 font-medium text-xs tracking-wide flex items-center gap-2 backdrop-blur-md border border-white/10">
            <div className="w-2 h-2 bg-red-500 rounded-full" />
            <span>Erase Mode: Click a shape to delete it</span>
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
