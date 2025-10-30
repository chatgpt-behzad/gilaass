// مسیر: src/components/MapDisplay.tsx

"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  Circle,
  useMapEvents,
} from "react-leaflet";
// ===== شروع تغییر اصلی =====
// فقط L را ایمپورت می‌کنیم و تایپ‌های اضافی را حذف می‌کنیم
import L from "leaflet";
// ===== پایان تغییر اصلی =====
import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

type Store = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number;
};

export type MapDisplayProps = {
  stores: Store[];
  userLocation?: [number, number] | null;
  searchRadius: number;
  center: [number, number];
};

function MapViewController({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    if (map && center && center.length === 2) {
      map.flyTo(center, zoom, {
        animate: true,
        duration: 1.5,
      });
    }
  }, [center, zoom, map]);
  return null;
}

const DynamicMarkers = ({
  stores,
  userLocation,
  searchRadius,
}: Omit<MapDisplayProps, "center">) => {
  const map = useMap();
  const [zoomLevel, setZoomLevel] = useState(map.getZoom());

  useMapEvents({
    zoomend: () => {
      setZoomLevel(map.getZoom());
    },
  });

  const getIconSize = (zoom: number): number => {
    if (zoom < 9) return 12;
    if (zoom < 11) return 18;
    if (zoom < 13) return 26;
    if (zoom < 15) return 32;
    return 38;
  };

  const currentIconSize = getIconSize(zoomLevel);

  const createStoreIcon = (isHighlighted: boolean) => {
    return new L.DivIcon({
      className: "bg-transparent border-none",
      html: `
        <img 
          src="${
            isHighlighted ? "/store-marker-highlight.svg" : "/store-marker.svg"
          }" 
          style="width: ${currentIconSize}px; height: ${currentIconSize}px;"
          class="${isHighlighted ? "drop-shadow-lg" : ""}" 
        />
      `,
      iconSize: [currentIconSize, currentIconSize],
      iconAnchor: [currentIconSize / 2, currentIconSize],
      popupAnchor: [0, -currentIconSize],
    });
  };

  const userIcon = useMemo(
    () =>
      new L.DivIcon({
        className: "user-location-icon",
        html: `<div class="bg-blue-500 w-4 h-4 rounded-full border-2 border-white shadow-lg"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      }),
    []
  );

  return (
    <>
      {userLocation && (
        <>
          <Circle
            center={userLocation}
            radius={searchRadius * 1000}
            pathOptions={{
              color: "blue",
              fillColor: "#3b82f6",
              fillOpacity: 0.1,
              weight: 1,
            }}
          />
          <Marker position={userLocation} icon={userIcon}>
            <Popup>شما اینجا هستید</Popup>
          </Marker>
        </>
      )}

      {stores.map((store) => {
        const isInRadius =
          userLocation &&
          store.distance != null &&
          store.distance <= searchRadius;

        if (
          userLocation &&
          store.distance != null &&
          store.distance > searchRadius
        ) {
          return null;
        }

        const iconToUse = createStoreIcon(!!isInRadius);

        return (
          <Marker
            key={store.id}
            position={[store.latitude, store.longitude]}
            icon={iconToUse}
          >
            <Popup>
              <div dir="rtl" className="font-sans">
                <Link
                  href={`/stores/${store.id}`}
                  className="font-bold text-base hover:text-blue-600"
                >
                  {store.name}
                </Link>
                {store.distance != null && (
                  <p className="text-sm text-gray-600">
                    فاصله: حدود {Math.round(store.distance)} کیلومتر
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
};

export default function MapDisplay({
  stores,
  userLocation,
  searchRadius,
  center,
}: MapDisplayProps) {
  if (!center || !Array.isArray(center) || center.length !== 2) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        <p className="mr-2">در حال بارگذاری نقشه...</p>
      </div>
    );
  }

  const zoom = userLocation || stores.length > 0 ? 12 : 9;

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={true}
      className="h-full w-full"
    >
      <MapViewController center={center} zoom={zoom} />
      <TileLayer
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <DynamicMarkers
        stores={stores}
        userLocation={userLocation}
        searchRadius={searchRadius}
      />
    </MapContainer>
  );
}
