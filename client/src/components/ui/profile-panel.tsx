import React from "react";
import { User, Mail, MapPin, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProfilePage({ onBack }: { onBack: () => void }) {
  return (
    <div className="h-full w-[314px] bg-white shadow-2xl flex flex-col border-r border-gray-200 font-sans">
      <div className="h-16 border-b border-gray-100 flex items-center px-4 bg-white">
        <h1 className="text-[#ea580c] text-lg font-normal tracking-wide">User Profile</h1>
      </div>
      <div className="p-6 space-y-6">
        <div className="flex flex-col items-center gap-3">
            <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center text-[#ea580c]">
                <User className="w-10 h-10" />
            </div>
            <div className="text-center">
                <h2 className="text-lg font-medium text-gray-800">Demo User</h2>
                <p className="text-sm text-gray-500">GIS Specialist</p>
            </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3 text-gray-600">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm">user@example.com</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-sm">Cologne, Germany</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm">Joined Nov 2025</span>
            </div>
        </div>

        <div className="pt-6">
            <Button variant="outline" className="w-full" onClick={onBack}>Back to Dashboard</Button>
        </div>
      </div>
    </div>
  );
}
