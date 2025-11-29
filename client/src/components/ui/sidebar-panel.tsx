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
    <div className="h-full w-[400px] bg-white border-r border-sidebar-border flex flex-col shadow-xl z-10 relative font-sans">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8 -ml-2 text-muted-foreground">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-medium text-primary tracking-tight">Define Project Scope</h1>
      </div>

      <ScrollArea className="flex-1">
        <Accordion type="single" collapsible defaultValue="aoi" className="w-full">
          
          {/* Section 1: Select Base Image */}
          <AccordionItem value="base-image" className="border-b border-sidebar-border px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3 text-foreground/80">
                <Layers className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Select Base Image</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-2 bg-secondary/30 rounded-md text-sm text-muted-foreground">
                Default: NRW DOP (Satellite)
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 2: Define Area of Interest */}
          <AccordionItem value="aoi" className="border-b border-sidebar-border px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3 text-foreground/80">
                <MapIcon className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Define Area of Interest</span>
              </div>
              <div className="ml-auto mr-2">
                 <Plus className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-2 pb-6 space-y-6">
              
              {/* Search & Tools */}
              <div className="space-y-3">
                <form onSubmit={handleSearch} className="relative">
                  {isSearching ? (
                    <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground animate-spin" />
                  ) : (
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  )}
                  <Input 
                    placeholder="Search for a city, town..." 
                    className="pl-9 bg-secondary/50 border-transparent hover:bg-secondary/80 transition-colors focus-visible:bg-white focus-visible:ring-primary/20 h-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </form>

                <div className="grid grid-cols-1 gap-2">
                    <Button 
                      variant={isDrawing ? "default" : "outline"}
                      className={cn(
                        "justify-start gap-2 h-10 font-medium transition-all",
                        isDrawing 
                          ? "bg-primary text-primary-foreground shadow-md" 
                          : "bg-white hover:bg-secondary/50 border-dashed border-2 text-foreground/70"
                      )}
                      onClick={onStartDrawing}
                    >
                      <MousePointer2 className="w-4 h-4" />
                      {isDrawing ? "Finish Drawing" : "Draw area on map"}
                    </Button>

                    <Button variant="ghost" className="justify-start gap-2 h-10 text-muted-foreground hover:text-foreground bg-secondary/20 hover:bg-secondary/40">
                      <Upload className="w-4 h-4" />
                      Upload a shape file
                    </Button>
                </div>
              </div>

              {/* Areas List */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground pl-1">Areas created</h3>
                <div className="space-y-1">
                  {aois.length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground text-sm italic border border-dashed rounded-lg bg-secondary/10">
                      No areas defined yet.
                    </div>
                  ) : (
                    aois.map((aoi) => (
                      <div 
                        key={aoi.id} 
                        className="group flex items-center justify-between p-2 pl-3 rounded-md border border-transparent hover:border-sidebar-border hover:bg-sidebar-accent/50 hover:shadow-sm transition-all duration-200 bg-white ring-1 ring-sidebar-border/50"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div 
                            className="w-3 h-3 rounded-full flex-shrink-0 ring-2 ring-offset-1 ring-offset-white" 
                            style={{ backgroundColor: aoi.color, '--tw-ring-color': aoi.color } as any} 
                          />
                          <span className="font-medium text-sm truncate text-foreground/90">{aoi.name}</span>
                        </div>
                        
                        <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 rounded-md backdrop-blur-sm">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 hover:text-primary"
                            onClick={() => toggleVisibility(aoi.id)}
                          >
                            {aoi.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 hover:text-destructive"
                            onClick={() => deleteAOI(aoi.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreVertical className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </AccordionContent>
          </AccordionItem>

          {/* Section 3: Define Objects */}
          <AccordionItem value="objects" className="border-b border-sidebar-border px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3 text-foreground/80">
                <Box className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Define Objects</span>
              </div>
              <div className="ml-auto mr-2">
                 <Plus className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-2 bg-secondary/30 rounded-md text-sm text-muted-foreground">
                Configure object detection parameters here.
              </div>
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </ScrollArea>

      {/* Footer Action */}
      <div className="p-4 border-t border-sidebar-border bg-white/50 backdrop-blur-sm">
        <Button className="w-full h-12 text-base shadow-lg hover:shadow-xl transition-all bg-primary hover:bg-primary/90 font-semibold tracking-wide">
          Confirm Project Scope
        </Button>
      </div>
    </div>
  );
}
