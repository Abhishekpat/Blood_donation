import React, { useRef, useEffect, useState } from 'react';
import { MapPin, Users, Phone, Heart, Loader, Search, Filter } from 'lucide-react';
import { useUser } from '../../context/UserContext';

declare global {
  interface Window {
    google: any;
  }
}

const HospitalMapPage: React.FC = () => {
  const { user } = useUser();
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const [selectedDonor, setSelectedDonor] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);
  const [searchRadius, setSearchRadius] = useState(10);
  const [filterBloodGroup, setFilterBloodGroup] = useState('');

  // Demo donors data for map display
  const demoNearbyDonors = [
    {
      id: '1',
      name: 'John Doe',
      bloodGroup: 'O+',
      lat: 19.0760,
      lng: 72.8777,
      contact: '+91-9876543210',
      availabilityStatus: 'Available',
      points: 1250,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      distance: 2.5
    },
    {
      id: '2',
      name: 'Priya Sharma',
      bloodGroup: 'A+',
      lat: 19.0820,
      lng: 72.8850,
      contact: '+91-9876543211',
      availabilityStatus: 'Available',
      points: 2000,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      distance: 3.2
    },
    {
      id: '3',
      name: 'Mike Wilson',
      bloodGroup: 'B+',
      lat: 19.0700,
      lng: 72.8700,
      contact: '+91-9876543212',
      availabilityStatus: 'Available',
      points: 750,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      distance: 1.8
    },
    {
      id: '4',
      name: 'Sarah Johnson',
      bloodGroup: 'AB+',
      lat: 19.0850,
      lng: 72.8900,
      contact: '+91-9876543213',
      availabilityStatus: 'Available',
      points: 1500,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      distance: 4.1
    },
    {
      id: '5',
      name: 'Amit Patel',
      bloodGroup: 'O-',
      lat: 19.0650,
      lng: 72.8650,
      contact: '+91-9876543214',
      availabilityStatus: 'Available',
      points: 3000,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      distance: 2.1
    },
    {
      id: '6',
      name: 'Neha Gupta',
      bloodGroup: 'A-',
      lat: 19.0900,
      lng: 72.8950,
      contact: '+91-9876543215',
      availabilityStatus: 'Available',
      points: 1800,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      distance: 5.3
    },
    {
      id: '7',
      name: 'Rajesh Kumar',
      bloodGroup: 'B-',
      lat: 19.0600,
      lng: 72.8600,
      contact: '+91-9876543216',
      availabilityStatus: 'Available',
      points: 2200,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      distance: 3.7
    },
    {
      id: '8',
      name: 'Kavya Reddy',
      bloodGroup: 'AB-',
      lat: 19.0950,
      lng: 72.9000,
      contact: '+91-9876543217',
      availabilityStatus: 'Available',
      points: 1600,
      location: { city: 'Mumbai', state: 'Maharashtra' },
      distance: 6.2
    }
  ];

  useEffect(() => {
    loadGoogleMaps();
  }, []);

  const loadGoogleMaps = () => {
    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      console.log('Google Maps already loaded');
      setIsScriptLoaded(true);
      setIsLoading(false);
      setTimeout(initializeMap, 100);
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      console.log('Google Maps script already exists, waiting for load...');
      // Wait for the existing script to load
      const checkLoaded = setInterval(() => {
        if (window.google && window.google.maps) {
          clearInterval(checkLoaded);
          setIsScriptLoaded(true);
          setIsLoading(false);
          setTimeout(initializeMap, 100);
        }
      }, 100);
      
      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(checkLoaded);
        if (!isScriptLoaded) {
          console.error('Google Maps failed to load within timeout');
          setIsLoading(false);
        }
      }, 10000);
      return;
    }

    // Load Google Maps script
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyCG2F74s8z-89sLFcmGO_MvstrT14rM0mo&libraries=places`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      console.log('Google Maps script loaded successfully');
      setIsScriptLoaded(true);
      setIsLoading(false);
      setTimeout(initializeMap, 100);
    };
    
    script.onerror = () => {
      console.error('Failed to load Google Maps script');
      setIsLoading(false);
    };

    document.head.appendChild(script);
  };

  const initializeMap = () => {
    if (!mapRef.current) {
      console.error('Map ref not available');
      setIsLoading(false);
      return;
    }

    if (!window.google || !window.google.maps) {
      console.error('Google Maps API not loaded');
      setIsLoading(false);
      return;
    }

    try {
      console.log('Initializing hospital map...');

      // Hospital location (default to Mumbai)
      const hospitalLocation = {
        lat: (user as any)?.lat || user?.location?.coordinates?.lat || 19.0760,
        lng: (user as any)?.lng || user?.location?.coordinates?.lng || 72.8777
      };

      // Initialize map centered on hospital
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: hospitalLocation,
        zoom: 13,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });

      // Add hospital marker
      const hospitalMarker = new window.google.maps.Marker({
        position: hospitalLocation,
        map: mapInstance,
        title: (user as any)?.hospitalName || 'Hospital',
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 15,
          fillColor: '#2563eb',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3
        }
      });

      // Add hospital info window
      const hospitalInfoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <h3 style="margin: 0 0 4px 0; color: #1f2937; font-weight: bold;">
              ${(user as any)?.hospitalName || 'Hospital'}
            </h3>
            <p style="margin: 0; color: #6b7280; font-size: 12px;">
              ${(user as any)?.hospitalType || 'Medical Center'}
            </p>
          </div>
        `
      });

      hospitalMarker.addListener('click', () => {
        hospitalInfoWindow.open(mapInstance, hospitalMarker);
      });

      // Draw search radius circle
      const radiusCircle = new window.google.maps.Circle({
        strokeColor: '#3b82f6',
        strokeOpacity: 0.6,
        strokeWeight: 2,
        fillColor: '#3b82f6',
        fillOpacity: 0.1,
        map: mapInstance,
        center: hospitalLocation,
        radius: searchRadius * 1000, // Convert km to meters
      });

      setMap(mapInstance);
      console.log('Hospital map initialized successfully');

      // Add donor markers
      plotDonorMarkers(mapInstance);

    } catch (error) {
      console.error('Error initializing map:', error);
      setIsLoading(false);
    }
  };

  const plotDonorMarkers = (mapInstance: any) => {
    console.log('Plotting donor markers...');
    
    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    
    // Filter donors based on search radius and blood group
    const filteredDonors = demoNearbyDonors.filter(donor => {
      const withinRadius = donor.distance <= searchRadius;
      const matchesBloodGroup = !filterBloodGroup || donor.bloodGroup === filterBloodGroup;
      return withinRadius && matchesBloodGroup;
    });
    
    const newMarkers = filteredDonors.map(donor => {
      const marker = new window.google.maps.Marker({
        position: { lat: donor.lat, lng: donor.lng },
        map: mapInstance,
        title: `${donor.name} (${donor.bloodGroup})`,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: '#dc2626',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2
        }
      });

      // Create info window for donor
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; min-width: 200px;">
            <h3 style="margin: 0 0 8px 0; color: #1f2937; font-weight: bold;">
              ${donor.name}
            </h3>
            <div style="margin-bottom: 4px;">
              <span style="color: #dc2626; font-weight: bold;">${donor.bloodGroup}</span>
              <span style="color: #6b7280; margin-left: 8px;">${donor.points} points</span>
            </div>
            <div style="color: #6b7280; font-size: 12px; margin-bottom: 8px;">
              ${donor.location.city}, ${donor.location.state}
            </div>
            <div style="color: #059669; font-size: 12px; margin-bottom: 8px;">
              Status: ${donor.availabilityStatus} • Distance: ${donor.distance} km
            </div>
            ${donor.contact ? `
              <a href="tel:${donor.contact}" 
                 style="display: inline-block; background: #2563eb; color: white; padding: 4px 8px; 
                        border-radius: 4px; text-decoration: none; font-size: 12px;">
                Call: ${donor.contact}
              </a>
            ` : ''}
          </div>
        `
      });

      // Add click listener to show donor info
      marker.addListener('click', () => {
        // Close all other info windows
        markers.forEach(m => {
          if (m.infoWindow) {
            m.infoWindow.close();
          }
        });
        
        infoWindow.open(mapInstance, marker);
        setSelectedDonor(donor);
      });

      // Store info window reference
      marker.infoWindow = infoWindow;

      return marker;
    });

    setMarkers(newMarkers);
    console.log(`Plotted ${newMarkers.length} donor markers`);
  };

  // Update map when filters change
  useEffect(() => {
    if (map && isScriptLoaded) {
      console.log('Updating map with new filters...');
      
      // Update radius circle
      const hospitalLocation = {
        lat: (user as any)?.lat || user?.location?.coordinates?.lat || 19.0760,
        lng: (user as any)?.lng || user?.location?.coordinates?.lng || 72.8777
      };

      // Remove existing circle and add new one
      const radiusCircle = new window.google.maps.Circle({
        strokeColor: '#3b82f6',
        strokeOpacity: 0.6,
        strokeWeight: 2,
        fillColor: '#3b82f6',
        fillOpacity: 0.1,
        map: map,
        center: hospitalLocation,
        radius: searchRadius * 1000,
      });

      // Re-plot markers with new filters
      plotDonorMarkers(map);
    }
  }, [searchRadius, filterBloodGroup, map, isScriptLoaded]);

  const filteredDonors = demoNearbyDonors.filter(donor => {
    const withinRadius = donor.distance <= searchRadius;
    const matchesBloodGroup = !filterBloodGroup || donor.bloodGroup === filterBloodGroup;
    return withinRadius && matchesBloodGroup;
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Donor Location Map</h1>
            <p className="text-gray-600 mt-1">Find nearby blood donors on the map</p>
          </div>
        </div>

        <div className="h-96 flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="text-center">
            <Loader className="animate-spin mx-auto mb-4" size={32} />
            <p className="text-gray-600">Loading Google Maps...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isScriptLoaded) {
    return (
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Donor Location Map</h1>
            <p className="text-gray-600 mt-1">Find nearby blood donors on the map</p>
          </div>
        </div>

        <div className="h-96 flex items-center justify-center bg-red-50 rounded-lg border border-red-200">
          <div className="text-center">
            <MapPin className="text-red-400 mx-auto mb-4" size={48} />
            <p className="text-red-600 font-medium">Failed to load Google Maps</p>
            <p className="text-red-500 text-sm mt-1">Please check your internet connection and try again</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Donor Location Map</h1>
          <p className="text-gray-600 mt-1">Find nearby blood donors on the interactive map</p>
        </div>
        <div className="flex items-center space-x-2">
          <MapPin className="text-blue-600" size={24} />
          <span className="text-sm text-gray-500">{filteredDonors.length} donors found</span>
        </div>
      </div>

      {/* Search Controls */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Radius</label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="1"
                max="50"
                value={searchRadius}
                onChange={(e) => setSearchRadius(parseInt(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm font-medium text-gray-900 w-16">{searchRadius} km</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Blood Group</label>
            <select
              value={filterBloodGroup}
              onChange={(e) => setFilterBloodGroup(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Blood Groups</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Map Legend */}
      <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-full"></div>
            </div>
            <span className="text-sm text-gray-700">Hospital Location</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
              <MapPin className="text-white" size={12} />
            </div>
            <span className="text-sm text-gray-700">Available Donors</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 border-2 border-blue-600 rounded-full bg-blue-100"></div>
            <span className="text-sm text-gray-700">{searchRadius}km Search Radius</span>
          </div>
        </div>
        <div className="text-sm text-gray-600">
          {filteredDonors.length} donors found
        </div>
      </div>

      {/* Map Container */}
      <div className="relative">
        <div 
          ref={mapRef} 
          className="w-full h-96 rounded-lg border border-gray-200 bg-gray-100"
          style={{ minHeight: '500px' }}
        />
        
        {/* Quick Stats Overlay */}
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3 space-y-2">
          <div className="flex items-center space-x-2">
            <Users className="text-blue-600" size={16} />
            <span className="text-sm font-medium text-gray-900">
              {filteredDonors.length} Available
            </span>
          </div>
          <div className="text-xs text-gray-600 space-y-1">
            {['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'].map(bloodGroup => {
              const count = filteredDonors.filter(d => d.bloodGroup === bloodGroup).length;
              return count > 0 ? (
                <div key={bloodGroup} className="flex justify-between">
                  <span>{bloodGroup}:</span>
                  <span className="font-medium">{count}</span>
                </div>
              ) : null;
            })}
          </div>
        </div>

        {/* Map Controls */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                if (map) {
                  const hospitalLocation = {
                    lat: (user as any)?.lat || user?.location?.coordinates?.lat || 19.0760,
                    lng: (user as any)?.lng || user?.location?.coordinates?.lng || 72.8777
                  };
                  map.setCenter(hospitalLocation);
                  map.setZoom(13);
                }
              }}
              className="bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
            >
              Center on Hospital
            </button>
            <button
              onClick={() => {
                if (map && filteredDonors.length > 0) {
                  const bounds = new window.google.maps.LatLngBounds();
                  filteredDonors.forEach(donor => {
                    bounds.extend({ lat: donor.lat, lng: donor.lng });
                  });
                  map.fitBounds(bounds);
                }
              }}
              className="bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700 transition-colors"
            >
              Show All Donors
            </button>
          </div>
        </div>
      </div>

      {/* Donor List Below Map */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Available Donors ({filteredDonors.length})</h2>
        </div>
        <div className="p-6">
          {filteredDonors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDonors.map((donor) => (
                <div 
                  key={donor.id} 
                  className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors cursor-pointer border border-gray-200"
                  onClick={() => setSelectedDonor(donor)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {donor.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{donor.name}</h4>
                      <div className="flex items-center space-x-2 text-sm">
                        <span className="text-red-600 font-medium">{donor.bloodGroup}</span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-600">{donor.points} pts</span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-600">{donor.distance} km</span>
                      </div>
                    </div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="mx-auto text-gray-400 mb-4" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No donors found</h3>
              <p className="text-gray-600">
                Try increasing the search radius or removing blood group filters.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Donor Details Modal */}
      {selectedDonor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Donor Information</h2>
            </div>
            <div className="p-6">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {selectedDonor.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedDonor.name}</h3>
                  <p className="text-red-600 font-semibold">{selectedDonor.bloodGroup}</p>
                  <p className="text-gray-600 text-sm">{selectedDonor.location.city}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Phone size={16} className="text-gray-600" />
                    <span className="text-gray-700">Contact</span>
                  </div>
                  <a 
                    href={`tel:${selectedDonor.contact}`}
                    className="text-blue-600 font-medium hover:text-blue-700"
                  >
                    {selectedDonor.contact}
                  </a>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <MapPin size={16} className="text-gray-600" />
                    <span className="text-gray-700">Distance</span>
                  </div>
                  <span className="text-gray-900">{selectedDonor.distance} km away</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Heart size={16} className="text-gray-600" />
                    <span className="text-gray-700">Donation Points</span>
                  </div>
                  <span className="text-yellow-600 font-semibold">{selectedDonor.points}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Users size={16} className="text-green-600" />
                    <span className="text-gray-700">Availability</span>
                  </div>
                  <span className="text-green-600 font-semibold">{selectedDonor.availabilityStatus}</span>
                </div>
              </div>
              
              <div className="flex space-x-4 mt-6">
                <button
                  onClick={() => setSelectedDonor(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <a
                  href={`tel:${selectedDonor.contact}`}
                  className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium text-center"
                >
                  Call Now
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalMapPage;