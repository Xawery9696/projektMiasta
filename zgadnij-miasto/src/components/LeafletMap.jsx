"use client";

import { useEffect } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { POLAND_BOUNDS } from "@/lib/geo";

function ClickHandler({ locked, onPick }) {
  useMapEvents({
    click(e) {
      if (!locked) {
        onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
}


function FitToResult({ guess, truth }) {
  const map = useMap();

  useEffect(() => {
    if (guess && truth) {
      map.fitBounds(
        [
          [guess.lat, guess.lng],
          [truth.lat, truth.lng],
        ],
        { padding: [60, 60], maxZoom: 9 },
      );
    }
  }, [guess, truth, map]);

  return null;
}

export default function LeafletMap({ guess, truth, locked, onPick }) {
  return (
    <MapContainer
      center={[52.1, 19.4]}
      zoom={6}
      minZoom={6}
      maxBounds={POLAND_BOUNDS}
      maxBoundsViscosity={1}
      style={{ height: "100%", width: "100%" }}
    >
      {}
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri"
        maxNativeZoom={16}
      />

      <ClickHandler locked={locked} onPick={onPick} />
      <FitToResult guess={guess} truth={truth} />

      {guess && truth && (
        <Polyline
          positions={[
            [guess.lat, guess.lng],
            [truth.lat, truth.lng],
          ]}
          pathOptions={{ color: "#14232E", weight: 2, dashArray: "6 6" }}
        />
      )}

      {guess && (
        <CircleMarker center={[guess.lat, guess.lng]} radius={9} pathOptions={{ color: "#fff", weight: 2, fillColor: "#C8364B", fillOpacity: 1 }}>
          <Tooltip direction="top" offset={[0, -8]}>
            Twój strzał
          </Tooltip>
        </CircleMarker>
      )}

      {truth && (
        <CircleMarker center={[truth.lat, truth.lng]} radius={9} pathOptions={{ color: "#fff", weight: 2, fillColor: "#0B7A75", fillOpacity: 1 }}>
          <Tooltip direction="top" offset={[0, -8]} permanent>
            {truth.name}
          </Tooltip>
        </CircleMarker>
      )}
    </MapContainer>
  );
}
