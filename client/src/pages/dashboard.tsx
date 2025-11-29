import React, { useState } from "react";
import MapView, { type AOI } from "@/components/map/MapView";
import Sidebar from "@/components/ui/sidebar-panel";
import { Navigation, Home, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { LatLngTuple } from "leaflet";

export default function Dashboard() {
  const [aois, setAois] = useState<AOI[]>([
    { id: "1", name: "Area 1", points: [], color: "#fde68a", visible: true },
    { id: "2", name: "Area 2", points: [], color: "#fde68a", visible: true }
  ]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mapCenter, setMapCenter] = useState<LatLngTuple | undefined>(undefined);

  const handleAOICreated = (newAOI: AOI) => {
    setAois([...aois, newAOI]);
  };

  const handleLocationSelect = (lat: number, lng: number) => {
    setMapCenter([lat, lng]);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background font-sans">
      {/* 
        Main Layout Z-Index Structure:
        1. MapView (Base Layer) - z-0
        2. Left Navigation Rail - z-30 (Must be above map)
        3. Sidebar Panel - z-20 (Must be above map)
      */}

      {/* Main Navigation Rail (Leftmost slim sidebar) */}
      <div className="w-14 bg-[#2c2c2c] flex flex-col items-center py-4 gap-6 z-30 shadow-2xl text-gray-400 h-full flex-shrink-0">
        {/* Brand/Logo Icon */}
        <div className="p-0 mb-2 cursor-pointer">
           <div className="w-8 h-8">
              <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                <path d="M22 2L2 8L10 12L16 18L22 2Z" fill="#ea580c" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M10 12L12 22L22 2" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
           </div>
        </div>
        
        <Tooltip>
           <TooltipTrigger>
              <div className="p-2 hover:text-white cursor-pointer transition-colors text-[#d4d4d8]">
                <Home className="w-6 h-6" />
              </div>
           </TooltipTrigger>
           <TooltipContent side="right">Home</TooltipContent>
        </Tooltip>

        <Tooltip>
           <TooltipTrigger>
               <div className="p-2 hover:text-white cursor-pointer transition-colors text-[#d4d4d8]">
                  <LayoutGrid className="w-6 h-6" />
                </div>
           </TooltipTrigger>
            <TooltipContent side="right">Projects</TooltipContent>
        </Tooltip>
      </div>

      {/* Application Sidebar */}
      <div className="z-20 h-full shadow-xl flex-shrink-0">
        <Sidebar 
          aois={aois} 
          setAois={setAois} 
          onStartDrawing={() => setIsDrawing(true)}
          isDrawing={isDrawing}
          onLocationSelect={handleLocationSelect}
        />
      </div>

      {/* Map Area - Expands to fill the entire screen behind the sidebar? 
          No, usually sidebars push content, but the user said: 
          "the UI behind the menu slide is transparent and visible the moving of the map can be seen"
          This implies the sidebar MIGHT be an overlay OR the map extends full width.
          Given standard GIS layouts, let's make the map fill the remaining space, 
          BUT to support the "transparent" look if requested (though the sidebar in screenshot is white opaque),
          I will ensure the map is the background.
      */}
      <div className="flex-1 relative h-full z-0">
        <MapView 
          aois={aois} 
          onAOICreated={handleAOICreated} 
          isDrawing={isDrawing}
          setIsDrawing={setIsDrawing}
          center={mapCenter}
        />
      </div>
    </div>
  );
}
