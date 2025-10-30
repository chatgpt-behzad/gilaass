// مسیر: src/components/InteractiveMap.tsx

"use client";

import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L, { LatLng, LeafletMouseEvent, LocationEvent, ErrorEvent } from "leaflet"; // Import specific Leaflet types
import "leaflet/dist/leaflet.css";
import { Button } from "./ui/button";
import toast from "react-hot-toast";

const customIcon = new L.Icon({
  iconUrl: "/marker-icon.png",
  iconRetinaUrl: "/marker-icon-2x.png",
  shadowUrl: "/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export type InteractiveMapProps = { // Exporting the type
  onLocationChange: (lat: number, lng: number) => void;
  center?: [number, number];
};

interface MapControlsProps {
  onLocationChange: (lat: number, lng: number) => void;
  setMarkerPosition: (position: LatLng) => void;
}

function MapControls({ onLocationChange, setMarkerPosition }: MapControlsProps) {
  const map = useMap();

  useMapEvents({
    click(e: LeafletMouseEvent) { // Type the event object
      const { lat, lng } = e.latlng;
      setMarkerPosition(e.latlng);
      onLocationChange(lat, lng);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  const handleGetMyLocation = () => {
    map
      .locate()
      .on("locationfound", function (e: LocationEvent) { // Type the event object
        const newPos = e.latlng;
        setMarkerPosition(newPos);
        map.flyTo(newPos, map.getZoom());
        onLocationChange(newPos.lat, newPos.lng);
        toast.success("موقعیت شما با موفقیت دریافت شد.");
      })
      .on("locationerror", function (e: ErrorEvent) { // Type the event object
        toast.error("امکان دسترسی به موقعیت مکانی شما وجود ندارد.");
        console.log(e);
      });
  };

  return (
    <Button
      type="button"
      onClick={handleGetMyLocation}
      className="absolute top-3 right-3 z-[1000] bg-white text-gray-800 font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-gray-100 text-sm"
    >
      موقعیت فعلی من
    </Button>
  );
}

export default function InteractiveMap({
  onLocationChange,
  center,
}: InteractiveMapProps) {
  const defaultCenter: [number, number] = [35.6892, 51.389];
  const [markerPosition, setMarkerPosition] = useState<LatLng | null>(
    center ? new L.LatLng(center[0], center[1]) : null
  );

  useEffect(() => {
    if (center) {
      setMarkerPosition(new L.LatLng(center[0], center[1]));
    }
  }, [center]);

  return (
    <div className="relative h-[400px] w-full rounded-lg overflow-hidden border-2 border-dashed">
      <MapContainer
        center={center || defaultCenter}
        zoom={center ? 13 : 8}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapControls
          onLocationChange={onLocationChange}
          setMarkerPosition={setMarkerPosition}
        />

        {markerPosition && (
          <Marker
            position={markerPosition}
            draggable={true}
            eventHandlers={{
              dragend(e) {
                const newPos = e.target.getLatLng() as LatLng; // Assert type if necessary or ensure getLatLng is typed
                setMarkerPosition(newPos);
                onLocationChange(newPos.lat, newPos.lng);
              },
            }}
            icon={customIcon}
          />
        )}
      </MapContainer>

      {!markerPosition && (
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white text-lg font-bold z-[500] pointer-events-none">
          برای انتخاب موقعیت روی نقشه کلیک کنید
        </div>
      )}
    </div>
  );
}
