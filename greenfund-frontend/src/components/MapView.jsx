import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const MapView = ({ center = [ -1.286389, 36.817223 ], zoom = 6, markers = [] }) => {
  return (
    <div className="map-card">
      <MapContainer center={center} zoom={zoom} style={{ height: '300px', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((m, i) => (
          <Marker position={[m.lat, m.lng]} key={i}>
            <Popup>
              <div className="popup-content">
                <div className="popup-title">{m.title}</div>
                {m.description && <div className="popup-desc">{m.description}</div>}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;