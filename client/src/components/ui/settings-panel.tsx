import React from "react";
import { Settings, Bell, Lock, Globe, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="h-full w-[314px] bg-white shadow-2xl flex flex-col border-r border-gray-200 font-sans">
      <div className="h-16 border-b border-gray-100 flex items-center px-4 bg-white">
        <h1 className="text-[#ea580c] text-lg font-normal tracking-wide">Settings</h1>
      </div>
      <div className="p-6 space-y-6">
        
        <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wider">Preferences</h3>
            
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-gray-600">
                    <Globe className="w-4 h-4" />
                    <span className="text-sm">Language</span>
                </div>
                <span className="text-xs text-gray-400">English</span>
            </div>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-gray-600">
                    <Moon className="w-4 h-4" />
                    <span className="text-sm">Dark Mode</span>
                </div>
                <Switch />
            </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-gray-100">
            <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wider">Notifications</h3>
            
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-gray-600">
                    <Bell className="w-4 h-4" />
                    <span className="text-sm">Email Alerts</span>
                </div>
                <Switch defaultChecked />
            </div>
        </div>

        <div className="pt-6">
            <Button variant="outline" className="w-full" onClick={onBack}>Back to Dashboard</Button>
        </div>
      </div>
    </div>
  );
}
