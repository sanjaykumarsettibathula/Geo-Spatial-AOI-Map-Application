import React, { useState } from "react";
import { Search, Upload, Trash2, Eye, EyeOff, MoreVertical, ChevronLeft, Map as MapIcon, MousePointer2, Plus, Layers, Box, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import type { AOI } from "@/components/map/MapView";

interface SidebarProps {
  aois: AOI[];
  setAois: React.Dispatch<React.SetStateAction<AOI[]>>;
  onStartDrawing: () => void;
  isDrawing: boolean;
  onLocationSelect: (lat: number, lng: number) => void;
}

export default function Sidebar({ aois, setAois, onStartDrawing, isDrawing, onLocationSelect }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const toggleVisibility = (id: string) => {
    setAois(aois.map(a => a.id === id ? { ...a, visible: !a.visible } : a));
  };

  const deleteAOI = (id: string) => {
    setAois(aois.filter(a => a.id !== id));
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        onLocationSelect(parseFloat(lat), parseFloat(lon));
      }
    } catch (error) {
      console.error("Search failed", error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="h-full w-[350px] bg-white border-r border-sidebar-border flex flex-col shadow-xl z-10 relative font-sans">
      {/* Header */}
      <div className="h-16 border-b border-sidebar-border flex items-center px-2">
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-orange-500 text-lg font-normal ml-2">Define Project Scope</h1>
      </div>

      <ScrollArea className="flex-1">
        <Accordion type="single" collapsible defaultValue="aoi" className="w-full">
          
          {/* Section 1: Select Base Image */}
          <AccordionItem value="base-image" className="border-b border-sidebar-border">
            <div className="flex items-center px-4 py-4 cursor-pointer w-full">
                <AccordionTrigger className="hover:no-underline py-0 flex-1">
                    <div className="flex items-center gap-2 text-gray-600 font-normal text-base">
                        <div className="w-4 flex justify-center"><span className="text-xs">▶</span></div>
                        <span>Select Base Image</span>
                    </div>
                </AccordionTrigger>
                <Plus className="w-5 h-5 text-gray-400 ml-auto" />
            </div>
            <AccordionContent className="px-8">
              <div className="p-2 bg-secondary/30 rounded-md text-sm text-muted-foreground">
                Default: NRW DOP (Satellite)
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 2: Define Area of Interest */}
          <AccordionItem value="aoi" className="border-b border-sidebar-border">
            <div className="flex items-center px-4 py-4 cursor-pointer w-full bg-white">
                 <AccordionTrigger className="hover:no-underline py-0 flex-1">
                    <div className="flex items-center gap-2 text-gray-600 font-normal text-base">
                        <div className="w-4 flex justify-center"><span className="text-xs rotate-90">▶</span></div>
                        <span>Define Area of Interest</span>
                    </div>
                </AccordionTrigger>
                <Plus className="w-5 h-5 text-gray-400 ml-auto" />
            </div>
            
            <AccordionContent className="pt-0 pb-6 px-8">
              
              {/* Areas List */}
              <div className="space-y-1 pl-2">
                {aois.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground text-sm italic border border-dashed rounded-lg bg-secondary/10">
                    No areas defined yet.
                  </div>
                ) : (
                  aois.map((aoi) => (
                    <div 
                      key={aoi.id} 
                      className="group flex items-center justify-between py-2 pr-1 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div 
                          className="w-4 h-4 flex-shrink-0 bg-[#fde68a]" 
                        />
                        <span className="text-sm text-gray-600 font-normal">{aoi.name}</span>
                      </div>
                      
                      <div className="flex items-center gap-1 text-gray-400">
                         <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 hover:text-destructive p-0"
                          onClick={() => deleteAOI(aoi.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 hover:text-primary p-0"
                          onClick={() => toggleVisibility(aoi.id)}
                        >
                          {aoi.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 p-0">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* Section 3: Define Objects */}
          <AccordionItem value="objects" className="border-b border-sidebar-border">
             <div className="flex items-center px-4 py-4 cursor-pointer w-full">
                <AccordionTrigger className="hover:no-underline py-0 flex-1">
                    <div className="flex items-center gap-2 text-gray-600 font-normal text-base">
                        <div className="w-4 flex justify-center"><span className="text-xs">▶</span></div>
                        <span>Define Objects</span>
                    </div>
                </AccordionTrigger>
                <Plus className="w-5 h-5 text-gray-400 ml-auto" />
            </div>
            <AccordionContent className="px-8">
              <div className="p-2 bg-secondary/30 rounded-md text-sm text-muted-foreground">
                Configure object detection parameters here.
              </div>
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </ScrollArea>
    </div>
  );
}
