import React, { useState, useCallback } from "react";
import { LatLng } from "leaflet";
import {
  Search,
  Trash2,
  Eye,
  EyeOff,
  MoreVertical,
  ChevronLeft,
  Plus,
  ChevronDown,
  ChevronRight,
  FileUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import type { AOI } from "@/components/map/MapView";

interface SidebarProps {
  aois: AOI[];
  setAois: React.Dispatch<React.SetStateAction<AOI[]>>;
  onStartDrawing: () => void;
  isDrawing: boolean;
  onLocationSelect: (lat: number, lng: number) => void;
  currentView: "initial" | "searching" | "list";
  setView: (view: "initial" | "searching" | "list") => void;
}

// Suggestions for mock search
const SUGGESTIONS = [
  { name: "Cologne City Proper", lat: 50.9375, lng: 6.9603 },
  { name: "Cologne Bonn Airport", lat: 50.8659, lng: 7.1427 },
  { name: "Leverkusen", lat: 51.0459, lng: 7.0192 },
];

export default function Sidebar({
  aois,
  setAois,
  onStartDrawing,
  isDrawing,
  onLocationSelect,
  currentView,
  setView,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<{
    name: string;
    lat: number;
    lng: number;
  } | null>(null);

  const toggleVisibility = (id: string) => {
    setAois(aois.map((a) => (a.id === id ? { ...a, visible: !a.visible } : a)));
  };

  const deleteAOI = (id: string) => {
    setAois(aois.filter((a) => a.id !== id));
    if (aois.length <= 1) {
      setView("initial");
    }
  };

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowSuggestions(e.target.value.length > 0);
  };

  const selectSuggestion = (suggestion: (typeof SUGGESTIONS)[0]) => {
    setSearchQuery(suggestion.name);
    setSelectedSuggestion(suggestion);
    setShowSuggestions(false);
    onLocationSelect(suggestion.lat, suggestion.lng);
  };

  // VIEW 2: SEARCH MODE UI
  if (currentView === "searching") {
    return (
      <div className="h-full w-full bg-white flex flex-col relative font-sans border-r border-gray-200">
        {/* Header */}
        <div className="h-16 border-b border-gray-100 flex items-center px-4 bg-white">
          <Button
            variant="ghost"
            size="icon"
            className="mr-2 -ml-2 text-gray-400"
            onClick={() => setView("initial")}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-[#ea580c] text-lg font-normal tracking-wide">
            Define Area of Interest
          </h1>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-gray-500 text-sm leading-relaxed">
            Search or use vector tool to create your region.
          </p>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Search Area
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={handleSearchInput}
                placeholder="Type a location..."
                className="pl-9 h-10 border-gray-200 focus-visible:ring-[#ea580c]"
              />

              {/* Suggestions Dropdown */}
              {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 py-1">
                  {SUGGESTIONS.filter((s) =>
                    s.name.toLowerCase().includes(searchQuery.toLowerCase())
                  ).map((s) => (
                    <div
                      key={s.name}
                      className="px-4 py-2 hover:bg-orange-50 cursor-pointer text-sm text-gray-700"
                      onClick={() => selectSuggestion(s)}
                    >
                      {s.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Button
            className="w-full bg-gray-500 hover:bg-gray-600 text-white h-12 text-base font-medium"
            onClick={() => {
              if (selectedSuggestion) {
                // Create a new AOI from the selected location
                const newAOI = {
                  id: crypto.randomUUID(),
                  name: selectedSuggestion.name,
                  points: [
                    new LatLng(
                      selectedSuggestion.lat - 0.01,
                      selectedSuggestion.lng - 0.01
                    ),
                    new LatLng(
                      selectedSuggestion.lat - 0.01,
                      selectedSuggestion.lng + 0.01
                    ),
                    new LatLng(
                      selectedSuggestion.lat + 0.01,
                      selectedSuggestion.lng + 0.01
                    ),
                    new LatLng(
                      selectedSuggestion.lat + 0.01,
                      selectedSuggestion.lng - 0.01
                    ),
                  ],
                  color: "#fde68a",
                  visible: true,
                };
                setAois((prev) => [...prev, newAOI]);
                setView("list");
              }
            }}
          >
            Apply outline as base image
          </Button>

          <p className="text-xs text-gray-400 text-center">
            You can always edit the shape of the area later
          </p>
        </div>

        <div className="mt-auto p-6 border-t border-gray-100">
          <Button
            disabled={aois.length === 0}
            className={cn(
              "w-full h-12 text-base font-medium",
              aois.length > 0
                ? "bg-amber-200 hover:bg-amber-300 text-amber-900"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            )}
            onClick={() => {
              // Save the current AOIs (you can add your save logic here)
              console.log("Confirmed AOIs:", aois);
              // Optionally, you can add navigation or other actions here
              // For example: onSaveAOIs(aois);
            }}
          >
            Confirm Area of Interest
          </Button>
        </div>
      </div>
    );
  }

  // VIEW 1 & 3: MAIN LIST (Initial or Populated)
  return (
    <div className="h-full w-full bg-white flex flex-col relative font-sans border-r border-gray-200">
      {/* Header */}
      <div className="h-16 border-b border-gray-100 flex items-center px-4 bg-white">
        <ChevronLeft className="w-5 h-5 text-gray-400 cursor-pointer hover:text-gray-600 mr-2" />
        <h1 className="text-[#ea580c] text-lg font-normal tracking-wide">
          Define Project Scope
        </h1>
      </div>

      <ScrollArea className="flex-1 bg-white">
        <Accordion
          type="single"
          collapsible
          defaultValue="aoi"
          className="w-full"
        >
          {/* Section 1: Select Base Image */}
          <AccordionItem
            value="base-image"
            className="border-b border-gray-100"
          >
            <AccordionTrigger className="hover:no-underline py-5 px-6 data-[state=open]:bg-white">
              <div className="flex items-center w-full">
                <div className="w-5 h-5 bg-[#3b82f6] rounded-[2px] flex items-center justify-center shadow-sm mr-3">
                  <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-white border-b-[4px] border-b-transparent ml-0.5"></div>
                </div>
                <span className="text-gray-700 font-normal text-[15px]">
                  Select Base Image
                </span>
                <Plus
                  className="w-5 h-5 text-gray-300 ml-auto font-light"
                  strokeWidth={1.5}
                />
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-4">
              <div className="text-sm text-gray-500 pl-8">
                NRW DOP (Satellite)
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 2: Define Area of Interest */}
          <AccordionItem value="aoi" className="border-b border-gray-100">
            <AccordionTrigger
              className="hover:no-underline py-5 px-6 data-[state=open]:bg-white"
              onClick={(e) => {
                // Prevent default to keep the accordion open
                e.preventDefault();
                e.stopPropagation();
                if (currentView === "list") {
                  setView("searching");
                }
              }}
            >
              <div className="flex items-center w-full">
                <div className="w-5 h-5 bg-[#3b82f6] rounded-[2px] flex items-center justify-center shadow-sm mr-3">
                  <div className="w-0 h-0 border-l-[4px] border-l-transparent border-t-[6px] border-t-white border-r-[4px] border-r-transparent mt-0.5"></div>
                </div>
                <span className="text-gray-700 font-normal text-[15px]">
                  Define Area of Interest
                </span>
                <Plus
                  className="w-5 h-5 text-gray-300 ml-auto font-light hover:text-[#ea580c]"
                  strokeWidth={1.5}
                  onClick={(e) => {
                    e.stopPropagation();
                    setView("searching");
                  }}
                />
              </div>
            </AccordionTrigger>

            <AccordionContent className="pt-0 pb-6 px-6">
              <div className="pl-0 space-y-1">
                {/* Conditional Rendering based on View State */}
                {currentView === "initial" && (
                  <div className="space-y-3 pl-2">
                    <div className="text-sm text-gray-800 font-medium leading-snug mb-4">
                      Define the area(s) where you will apply your object count
                      & detection model
                    </div>

                    <div className="text-xs text-gray-500 mb-2 font-medium">
                      Options:
                    </div>

                    {/* Search/Draw Card */}
                    <div
                      className="bg-[#fbf8f3] border border-[#e8dfce] rounded-lg p-4 cursor-pointer hover:border-[#ea580c] transition-colors group"
                      onClick={() => setView("searching")}
                    >
                      <div className="flex items-center gap-3 text-gray-600 group-hover:text-[#ea580c]">
                        <Search className="w-4 h-4" />
                        <span className="text-sm">
                          Search for a city, town...
                        </span>
                      </div>
                      <div className="ml-7 text-sm text-gray-500 mt-1">
                        or{" "}
                        <span className="font-medium text-gray-700">draw</span>{" "}
                        area on map
                      </div>
                    </div>

                    {/* Upload Card */}
                    <div className="bg-[#fbf8f3] border border-[#e8dfce] rounded-lg p-3 cursor-pointer hover:border-[#ea580c] transition-colors flex items-center gap-3 text-gray-600">
                      <FileUp className="w-4 h-4" />
                      <span className="text-sm">Uploading a shape file</span>
                    </div>
                  </div>
                )}

                {currentView === "list" && (
                  <>
                    {aois.length === 0 ? (
                      <div className="mt-2 border border-dashed border-gray-200 rounded-md py-8 text-center">
                        <span className="text-gray-400 italic text-sm font-light">
                          No areas defined yet.
                        </span>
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
                            <span className="text-[14px] text-gray-600 font-normal">
                              {aoi.name}
                            </span>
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
                              {aoi.visible ? (
                                <Eye className="w-3.5 h-3.5" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 p-0"
                            >
                              <MoreVertical className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}

                    {/* Removed redundant 'Add another area' button */}
                  </>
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
                <span className="text-gray-700 font-normal text-[15px]">
                  Define Objects
                </span>
                <Plus
                  className="w-5 h-5 text-gray-300 ml-auto font-light"
                  strokeWidth={1.5}
                />
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6">
              <div className="text-sm text-gray-500 pl-8">
                Object detection settings
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </ScrollArea>
    </div>
  );
}
