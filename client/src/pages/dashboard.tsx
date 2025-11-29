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
    <div className="relative h-screen w-screen overflow-hidden bg-background font-sans">
      {/* 
         Map Layer - Full Screen Background
         z-0 to ensure it's behind everything
      */}
      <div className="absolute inset-0 z-0">
        <MapView 
          aois={aois} 
          onAOICreated={handleAOICreated} 
          isDrawing={isDrawing}
          setIsDrawing={setIsDrawing}
          center={mapCenter}
        />
      </div>

      {/* 
        Left Overlay Container 
        Contains Nav Rail and Sidebar
        Pointer events allowed on children, but passed through on the container itself
      */}
      <div className="absolute top-0 left-0 bottom-0 z-10 flex pointer-events-none">
        
        {/* Navigation Rail - Pointer events enabled */}
        <div className="w-16 bg-[#2c2c2c] flex flex-col items-center py-6 gap-8 shadow-2xl text-gray-400 h-full pointer-events-auto">
          {/* Brand/Logo Icon */}
          <div className="mb-2 cursor-pointer text-orange-500 hover:text-orange-400 transition-colors">
             <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 2L2 8.5L10.5 11.5L15.5 18L22 2Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
             </svg>
          </div>
          
          <Tooltip>
             <TooltipTrigger>
                <div className="p-2 hover:text-white cursor-pointer transition-colors text-[#9ca3af]">
                  <Home className="w-6 h-6" />
                </div>
             </TooltipTrigger>
             <TooltipContent side="right">Home</TooltipContent>
          </Tooltip>

          <Tooltip>
             <TooltipTrigger>
                 <div className="p-2 hover:text-white cursor-pointer transition-colors text-[#9ca3af]">
                    <LayoutGrid className="w-6 h-6" />
                  </div>
             </TooltipTrigger>
              <TooltipContent side="right">Projects</TooltipContent>
          </Tooltip>
        </div>

        {/* Sidebar Panel - Pointer events enabled */}
        <div className="h-full pointer-events-auto shadow-2xl">
          <Sidebar 
            aois={aois} 
            setAois={setAois} 
            onStartDrawing={() => setIsDrawing(true)}
            isDrawing={isDrawing}
            onLocationSelect={handleLocationSelect}
          />
        </div>
      </div>
    </div>
  );
}
