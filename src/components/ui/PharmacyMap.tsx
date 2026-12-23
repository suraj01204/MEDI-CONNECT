import React, { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { ExternalLink, MapPin, Phone } from 'lucide-react';
import { Pharmacy } from '../../types';
import { getPharmacyPreviewPath } from '../../lib/tenant';
import { buildTelLink } from '../../lib/utils';

const createPinIcon = (color: string) =>
  L.divIcon({
    className: 'mediconnect-map-pin',
    html: `<div style="width:28px;height:28px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:${color};border:3px solid #ffffff;box-shadow:0 4px 10px rgba(15,23,42,0.3);display:flex;align-items:center;justify-content:center;">
      <div style="width:8px;height:8px;border-radius:9999px;background:#ffffff;transform:rotate(45deg);"></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });

const FitBounds: React.FC<{ points: Array<[number, number]> }> = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
  }, [map, points]);
  return null;
};

interface PharmacyMapProps {
  pharmacies: Pharmacy[];
  heightClass?: string;
  userLocation?: { lat: number; lng: number } | null;
  singleStoreMode?: boolean;
}

export const PharmacyMap: React.FC<PharmacyMapProps> = ({
  pharmacies,
  heightClass = 'h-[420px]',
  userLocation,
  singleStoreMode = false,
}) => {
  const points = useMemo<Array<[number, number]>>(() => {
    const pts: Array<[number, number]> = pharmacies.map((p) => [
      p.coordinates.lat,
      p.coordinates.lng,
    ]);
    if (userLocation) pts.push([userLocation.lat, userLocation.lng]);
    return pts;
  }, [pharmacies, userLocation]);

  const center: [number, number] =
    points[0] ?? [20.5937, 78.9629]; // India center fallback

  const userIcon = useMemo(() => createPinIcon('#0284c7'), []);

  return (
    <div className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 relative`}>
      <MapContainer
        center={center}
        zoom={singleStoreMode ? 15 : 5}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
            <Popup>
              <div className="text-xs font-semibold text-slate-800">Your Location</div>
            </Popup>
          </Marker>
        )}
        {pharmacies.map((pharmacy) => {
          const pinColor =
            pharmacy.planId === 'pro'
              ? '#6d28d9'
              : pharmacy.planId === 'premium'
              ? '#0d9488'
              : '#15803d';
          return (
            <Marker
              key={pharmacy.id}
              position={[pharmacy.coordinates.lat, pharmacy.coordinates.lng]}
              icon={createPinIcon(pinColor)}
            >
              <Popup>
                <div className="min-w-[200px] p-0.5 font-sans">
                  <p className="text-sm font-bold text-slate-900">{pharmacy.name}</p>
                  <p className="mt-0.5 flex items-start gap-1 text-xs text-slate-600">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                    {pharmacy.area}, {pharmacy.city} — {pharmacy.pinCode}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                    <Phone className="h-3 w-3 text-slate-400" />
                    <a href={buildTelLink(pharmacy.phone)} className="hover:underline">
                      {pharmacy.phone}
                    </a>
                  </p>
                  {!singleStoreMode && (
                    <Link
                      to={getPharmacyPreviewPath(pharmacy.slug)}
                      className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      Open Storefront
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
