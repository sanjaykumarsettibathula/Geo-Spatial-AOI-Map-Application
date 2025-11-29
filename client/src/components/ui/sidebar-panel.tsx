import React, { useState } from "react";
import { Search, Trash2, Eye, EyeOff, MoreVertical, ChevronLeft, Plus, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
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

// Custom Blue Square Icon for Accordion
const BlueSquareIcon = ({ isOpen }: { isOpen: boolean }) => (
  <div className="w-5 h-5 bg-blue-500 rounded-[2px] flex items-center justify-center shadow-sm mr-3 transition-transform">
    {isOpen ? (
        <ChevronDown className="w-3.5 h-3.5 text-white" strokeWidth={3} />
    ) : (
        <ChevronRight className="w-3.5 h-3.5 text-white" strokeWidth={3} />
    )}
  </div>
);

export default function Sidebar({ aois, setAois, onStartDrawing, isDrawing, onLocationSelect }: SidebarProps) {
  const toggleVisibility = (id: string) => {
    setAois(aois.map(a => a.id === id ? { ...a, visible: !a.visible } : a));
  };

  const deleteAOI = (id: string) => {
    setAois(aois.filter(a => a.id !== id));
  };

  return (
    <div className="h-full w-[380px] bg-white flex flex-col relative font-sans border-r border-gray-200">
      {/* Header */}
      <div className="h-16 border-b border-gray-100 flex items-center px-4 bg-white">
        <ChevronLeft className="w-5 h-5 text-gray-400 cursor-pointer hover:text-gray-600 mr-2" />
        <h1 className="text-[#ea580c] text-lg font-normal tracking-wide">Define Project Scope</h1>
      </div>

      <ScrollArea className="flex-1 bg-white">
        <Accordion type="single" collapsible defaultValue="aoi" className="w-full">
          
          {/* Section 1: Select Base Image */}
          <AccordionItem value="base-image" className="border-b border-gray-100">
            <AccordionTrigger className="hover:no-underline py-5 px-6 data-[state=open]:bg-white [&[data-state=open]>div>div]:rotate-0">
               <div className="flex items-center w-full">
                  <div className="w-5 h-5 bg-[#3b82f6] rounded-[2px] flex items-center justify-center shadow-sm mr-3">
                    <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-white border-b-[4px] border-b-transparent ml-0.5"></div>
                  </div>
                  <span className="text-gray-700 font-normal text-[15px]">Select Base Image</span>
                  <Plus className="w-5 h-5 text-gray-300 ml-auto font-light" strokeWidth={1.5} />
               </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-4">
               <div className="text-sm text-gray-500 pl-8">NRW DOP (Satellite)</div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 2: Define Area of Interest */}
          <AccordionItem value="aoi" className="border-b border-gray-100">
            <AccordionTrigger className="hover:no-underline py-5 px-6 data-[state=open]:bg-white">
               <div className="flex items-center w-full">
                  <div className="w-5 h-5 bg-[#3b82f6] rounded-[2px] flex items-center justify-center shadow-sm mr-3">
                     <div className="w-0 h-0 border-l-[4px] border-l-transparent border-t-[6px] border-t-white border-r-[4px] border-r-transparent mt-0.5"></div>
                  </div>
                  <span className="text-gray-700 font-normal text-[15px]">Define Area of Interest</span>
                  <Plus className="w-5 h-5 text-gray-300 ml-auto font-light" strokeWidth={1.5} />
               </div>
            </AccordionTrigger>
            
            <AccordionContent className="pt-0 pb-6 px-6">
              <div className="pl-0 space-y-1">
                {aois.length === 0 ? (
                  <div className="mt-2 border border-dashed border-gray-200 rounded-md py-8 text-center">
                    <span className="text-gray-400 italic text-sm font-light">No areas defined yet.</span>
                  </div>
                ) : (
                  aois.map((aoi) => (
                    <div 
                      key={aoi.id} 
                      className="group flex items-center justify-between py-2 hover:bg-gray-50 transition-colors rounded-md px-2 -mx-2"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        {/* Yellow Square Indicator */}
                        <div className="w-3.5 h-3.5 bg-[#fde68a] rounded-[1px]" />
                        <span className="text-[14px] text-gray-600 font-normal">{aoi.name}</span>
                      </div>
                      
                      <div className="flex items-center gap-1 text-gray-400">
                         <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 hover:text-destructive p-0"
                          onClick={() => deleteAOI(aoi.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 hover:text-primary p-0"
                          onClick={() => toggleVisibility(aoi.id)}
                        >
                          {aoi.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6 p-0">
                          <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 3: Define Objects */}
          <AccordionItem value="objects" className="border-b border-gray-100">
            <AccordionTrigger className="hover:no-underline py-5 px-6 data-[state=open]:bg-white">
               <div className="flex items-center w-full">
                  <div className="w-5 h-5 bg-[#3b82f6] rounded-[2px] flex items-center justify-center shadow-sm mr-3">
                    <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-white border-b-[4px] border-b-transparent ml-0.5"></div>
                  </div>
                  <span className="text-gray-700 font-normal text-[15px]">Define Objects</span>
                  <Plus className="w-5 h-5 text-gray-300 ml-auto font-light" strokeWidth={1.5} />
               </div>
            </AccordionTrigger>
            <AccordionContent className="px-6">
               <div className="text-sm text-gray-500 pl-8">Object detection settings</div>
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </ScrollArea>
    </div>
  );
}
