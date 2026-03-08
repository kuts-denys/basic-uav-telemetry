"use client";

import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Card } from "@/components/ui/card";

// Fix for default marker icons in Leaflet with Webpack/Vite
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

interface MapViewProps {
  center: [number, number];
}

function ChangeView({ center }: MapViewProps) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

interface UAVMapProps {
  lat: number;
  lon: number;
}

export default function UAVMap({ lat, lon }: UAVMapProps) {
  const position: [number, number] = [lat, lon];
  const hasValidPos = lat !== 0 || lon !== 0;

  return (
    <Card className="p-0 overflow-hidden border-muted/50 bg-card/50 backdrop-blur-sm h-[400px] lg:h-[500px] relative z-0">
      {!hasValidPos ? (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          Waiting for GPS coordinates...
        </div>
      ) : (
        <MapContainer
          center={position}
          zoom={15}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={position} />
          <ChangeView center={position} />
        </MapContainer>
      )}
    </Card>
  );
}
