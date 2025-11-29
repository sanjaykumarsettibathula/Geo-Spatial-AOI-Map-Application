import React, { useState } from "react";
import MapView, { type AOI } from "@/components/map/MapView";
import Sidebar from "@/components/ui/sidebar-panel";
import { Navigation, Square, MousePointer2, BoxSelect } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { LatLngTuple } from "leaflet";

export default function Dashboard() {
  const [aois, setAois] = useState<AOI[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mapCenter, setMapCenter] = useState<LatLngTuple | undefined>(undefined);

  const handleAOICreated = (newAOI: AOI) => {
    setAois([...aois, newAOI]);
  };

  const handleLocationSelect = (lat: number, lng: number) => {
    setMapCenter([lat, lng]);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Main Navigation Rail (Leftmost slim sidebar from screenshot) */}
      <div className="w-14 bg-zinc-900 flex flex-col items-center py-4 gap-4 z-20 shadow-2xl text-white/70">
        <div className="p-2 bg-orange-500 rounded-md mb-4 text-white shadow-orange-500/20 shadow-lg">
           <Navigation className="w-6 h-6" />
        </div>
        <Tooltip>
           <TooltipTrigger>
              <div className="p-2 hover:bg-white/10 rounded-md cursor-pointer transition-colors">
                <Square className="w-5 h-5" />
              </div>
           </TooltipTrigger>
           <TooltipContent side="right">Home</TooltipContent>
        </Tooltip>
        <div className="p-2 hover:bg-white/10 rounded-md cursor-pointer transition-colors">
           <BoxSelect className="w-5 h-5" />
        </div>
      </div>

      {/* Application Sidebar */}
      <Sidebar 
        aois={aois} 
        setAois={setAois} 
        onStartDrawing={() => setIsDrawing(true)}
        isDrawing={isDrawing}
        onLocationSelect={handleLocationSelect}
      />

      {/* Map Area */}
      <div className="flex-1 relative">
        <MapView 
          aois={aois} 
          onAOICreated={handleAOICreated} 
          isDrawing={isDrawing}
          setIsDrawing={setIsDrawing}
          center={mapCenter}
        />

        {/* Floating Drawing Tools (Right Side) */}
        <div className="absolute top-1/2 -translate-y-1/2 right-4 flex flex-col gap-2 bg-white p-1.5 rounded-lg shadow-xl border border-gray-100 z-[1000]">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant={isDrawing ? "default" : "ghost"} 
                size="icon" 
                onClick={() => setIsDrawing(!isDrawing)}
                className={isDrawing ? "bg-primary hover:bg-primary/90" : "hover:bg-orange-50 hover:text-orange-600"}
              >
                <MousePointer2 className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">Draw Polygon</TooltipContent>
          </Tooltip>
          
          <Button variant="ghost" size="icon" className="hover:bg-orange-50 hover:text-orange-600">
            <BoxSelect className="w-5 h-5" />
          </Button>
          <div className="h-px w-full bg-gray-100 my-1" />
           {/* Add more tools as needed */}
        </div>
      </div>
    </div>
  );
}
