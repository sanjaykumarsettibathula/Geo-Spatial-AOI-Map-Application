import React, { useState } from "react";
import MapView, { type AOI } from "@/components/map/MapView";
import Sidebar from "@/components/ui/sidebar-panel";
import { Navigation, Home, LayoutGrid, User, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { LatLngTuple } from "leaflet";

export default function Dashboard() {
  // Initialize with empty array
  const [aois, setAois] = useState<AOI[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mapCenter, setMapCenter] = useState<LatLngTuple | undefined>(undefined);

  // State to manage the Sidebar View Flow
  const [sidebarView, setSidebarView] = useState<'initial' | 'searching' | 'list'>('initial');

  const handleAOICreated = (newAOI: AOI) => {
    setAois(prev => [...prev, newAOI]);
    setSidebarView('list'); 
  };

  const handleAOIUpdate = (updatedAOI: AOI) => {
    setAois(prev => prev.map(a => a.id === updatedAOI.id ? updatedAOI : a));
  };

  const handleAOIDelete = (id: string) => {
    setAois(prev => prev.filter(a => a.id !== id));
    if (aois.length <= 1) {
        setSidebarView('initial');
    }
  };

  const handleLocationSelect = (lat: number, lng: number) => {
    setMapCenter([lat, lng]);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-background font-sans">
      <div className="absolute inset-0 z-0">
        <MapView 
          aois={aois} 
          onAOICreated={handleAOICreated} 
          onAOIUpdate={handleAOIUpdate}
          onAOIDelete={handleAOIDelete}
          isDrawing={isDrawing}
          setIsDrawing={setIsDrawing}
          center={mapCenter}
        />
      </div>

      <div className="absolute top-0 left-0 bottom-0 z-10 flex pointer-events-none">
        
        <div className="w-[72px] bg-[#0000007D] flex flex-col items-center py-6 gap-8 shadow-2xl text-gray-300 h-full pointer-events-auto backdrop-blur-sm">
          <div className="mb-4 cursor-pointer text-orange-500 hover:text-orange-400 transition-colors">
             <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 2L2 8.5L10.5 11.5L15.5 18L22 2Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
             </svg>
          </div>
          
          <Tooltip>
             <TooltipTrigger>
                <div className="p-3 hover:text-white cursor-pointer transition-colors text-white/70 hover:bg-white/10 rounded-lg">
                  <Home className="w-6 h-6" />
                </div>
             </TooltipTrigger>
             <TooltipContent side="right">Home</TooltipContent>
          </Tooltip>

          <Tooltip>
             <TooltipTrigger>
                 <div className="p-3 hover:text-white cursor-pointer transition-colors text-white/70 hover:bg-white/10 rounded-lg">
                    <LayoutGrid className="w-6 h-6" />
                  </div>
             </TooltipTrigger>
              <TooltipContent side="right">Projects</TooltipContent>
          </Tooltip>

          <div className="flex-1" />

          <Tooltip>
             <TooltipTrigger>
                 <div className="p-3 hover:text-white cursor-pointer transition-colors text-white/70 hover:bg-white/10 rounded-lg">
                    <User className="w-6 h-6" />
                  </div>
             </TooltipTrigger>
              <TooltipContent side="right">Profile</TooltipContent>
          </Tooltip>

          <Tooltip>
             <TooltipTrigger>
                 <div className="p-3 hover:text-white cursor-pointer transition-colors text-white/70 hover:bg-white/10 rounded-lg">
                    <Settings className="w-6 h-6" />
                  </div>
             </TooltipTrigger>
              <TooltipContent side="right">Settings</TooltipContent>
          </Tooltip>
        </div>

        <div className="h-full pointer-events-auto shadow-2xl w-[314px]">
          <Sidebar 
            aois={aois} 
            setAois={setAois} 
            onStartDrawing={() => setIsDrawing(true)}
            isDrawing={isDrawing}
            onLocationSelect={handleLocationSelect}
            currentView={sidebarView}
            setView={setSidebarView}
          />
        </div>
      </div>
    </div>
  );
}
