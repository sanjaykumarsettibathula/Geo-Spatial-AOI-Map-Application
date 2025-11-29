import React from "react";
import { Folder, Plus, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProjectsPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="h-full w-[314px] bg-white shadow-2xl flex flex-col border-r border-gray-200 font-sans">
      <div className="h-16 border-b border-gray-100 flex items-center px-4 bg-white">
        <h1 className="text-[#ea580c] text-lg font-normal tracking-wide">Projects</h1>
      </div>
      <div className="p-4 space-y-4">
        
        <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500">Recent Projects</span>
            <Button variant="ghost" size="icon" className="h-6 w-6"><Plus className="w-4 h-4" /></Button>
        </div>

        {[1, 2, 3].map((i) => (
            <div key={i} className="p-3 border border-gray-100 rounded-lg hover:border-orange-200 transition-colors cursor-pointer bg-gray-50/50">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Folder className="w-4 h-4 text-orange-500" />
                        <span className="text-sm font-medium text-gray-700">Project Alpha {i}</span>
                    </div>
                    <MoreHorizontal className="w-4 h-4 text-gray-400" />
                </div>
                <div className="text-xs text-gray-400 pl-6">Last edited 2 days ago</div>
            </div>
        ))}

        <div className="pt-6">
            <Button variant="outline" className="w-full" onClick={onBack}>Back to Dashboard</Button>
        </div>
      </div>
    </div>
  );
}
