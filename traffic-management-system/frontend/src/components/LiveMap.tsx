"use client";
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const sirenIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #ef4444; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px #ef4444; animation: pulse 1s infinite;">
           <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: white; font-size: 12px; font-weight: bold;">EV</div>
         </div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export default function LiveMap() {
  const [progress, setProgress] = useState(0);

  // 10-second simulation loop
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 1) return 0;
        return prev + 0.005; // 200 steps
      });
    }, 50);
    return () => clearInterval(timer);
  }, []);

  // EV Animation Path
  const startPos = [12.9750, 77.6000];
  const targetPos = [12.9738, 77.6074];
  
  // Interpolate current position
  const currentLat = startPos[0] + (targetPos[0] - startPos[0]) * progress;
  const currentLng = startPos[1] + (targetPos[1] - startPos[1]) * progress;

  // Dynamic Signal Logic
  let evRouteSignal = "green";
  let crossTrafficSignal = "red";
  let aiStatusText = "⚠️ AI PREEMPTION ACTIVE";
  
  if (progress > 0.85 && progress < 0.95) {
     aiStatusText = "✅ EV PASSING THROUGH";
  } else if (progress >= 0.95) {
     evRouteSignal = "yellow";
     crossTrafficSignal = "green";
     aiStatusText = "🔄 RECOVERY TO NORMAL";
  }

  const intersections = [
    { id: 1, lat: 12.9766, lng: 77.5713, status: "red", density: 0.6, name: "Majestic" },
    { 
      id: 2, 
      lat: 12.9738, 
      lng: 77.6074, 
      status: evRouteSignal, 
      crossStatus: crossTrafficSignal,
      density: 0.8, 
      name: "MG Road Intersection",
      desc: aiStatusText
    },
    { id: 3, lat: 12.9348, lng: 77.6258, status: "yellow", density: 0.5, name: "Koramangala Sony World" },
    { id: 4, lat: 12.9784, lng: 77.6395, status: "green", density: 0.2, name: "Indiranagar 100ft Road" }
  ];

  return (
    <div style={{ height: "100%", width: "100%", minHeight: "400px", borderRadius: "0.75rem", overflow: "hidden", zIndex: 0 }}>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 15px rgba(239, 68, 68, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }
      `}</style>
      
      <MapContainer center={[12.9716, 77.5946]} zoom={14} style={{ height: "100%", width: "100%", zIndex: 0 }}>
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        
        {/* Draw the Green Corridor Route. It shrinks as the EV moves forward! */}
        <Polyline 
          positions={[[currentLat, currentLng], targetPos as [number, number]]} 
          pathOptions={{ color: '#10b981', weight: 5, dashArray: '10, 10', opacity: 0.8 }} 
        />

        {intersections.map(int => (
          <Circle 
            key={int.id}
            center={[int.lat, int.lng]} 
            radius={80 + (int.density * 150)}
            pathOptions={{ 
              color: int.status === "red" ? "#f43f5e" : int.status === "green" ? "#10b981" : "#f59e0b",
              fillColor: int.status === "red" ? "#f43f5e" : int.status === "green" ? "#10b981" : "#f59e0b",
              fillOpacity: int.id === 2 ? 0.5 : 0.3,
              weight: int.id === 2 ? 4 : 2
            }}
          >
            <Popup>
              <div className="text-slate-900 font-bold text-lg border-b pb-1 mb-2">{int.name}</div>
              
              {int.id === 2 ? (
                <div className="bg-slate-100 rounded p-2 text-sm shadow-inner">
                  <div className={`font-bold mb-2 text-center rounded py-1 ${int.status === 'yellow' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {int.desc}
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-200 pb-1 mb-1">
                    <span className="font-semibold text-slate-700">EV Route:</span> 
                    <span className="font-bold px-2 py-0.5 rounded text-white" style={{backgroundColor: int.status === 'green' ? '#10b981' : int.status === 'yellow' ? '#f59e0b' : '#f43f5e'}}>
                      {int.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-700">Cross-Traffic:</span> 
                    <span className="font-bold px-2 py-0.5 rounded text-white" style={{backgroundColor: int.crossStatus === 'red' ? '#f43f5e' : '#10b981'}}>
                      {int.crossStatus!.toUpperCase()}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-slate-600 font-medium">Density: {(int.density * 100).toFixed(0)}%</div>
                  <div className="text-slate-500 text-sm font-bold uppercase" style={{ color: int.status === "green" ? "#10b981" : int.status === "red" ? "#f43f5e" : "#f59e0b"}}>
                    Signal: {int.status}
                  </div>
                </>
              )}
            </Popup>
          </Circle>
        ))}

        <Marker position={[currentLat, currentLng]} icon={sirenIcon}>
          <Popup>
            <div className="text-rose-600 font-bold text-lg">🚨 Ambulance Unit 7</div>
            <div className="text-slate-600 font-medium text-sm mt-1">
              {progress < 0.95 ? "Speeding towards MG Road" : "Intersection Cleared"}
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
