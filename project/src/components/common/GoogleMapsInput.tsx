import React, { useRef, useEffect, useState } from 'react';
import { MapPin, Loader } from 'lucide-react';

interface GoogleMapsInputProps {
  value: string;
  onChange: (address: string, lat: number, lng: number) => void;
  placeholder?: string;
  error?: string;
}

declare global {
  interface Window {
    google: any;
    initGoogleMapsInput: () => void;
  }
}

const GoogleMapsInput: React.FC<GoogleMapsInputProps> = ({
  value,
  onChange,
  placeholder = "Enter your address",
  error
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);
  const [autocomplete, setAutocomplete] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  useEffect(() => {
    loadGoogleMaps();
  }, []);

  const loadGoogleMaps = () => {
    // Check if Google Maps is already loaded
    if (window.google && window.google.maps && window.google.maps.places) {
      console.log('Google Maps already loaded');
      setIsScriptLoaded(true);
      setIsLoading(false);
      setTimeout(initializeComponents, 100);
      return;
    }

    // Check if script is already being loaded
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      console.log('Google Maps script already exists, waiting for load...');
      // Wait for the existing script to load
      const checkLoaded = setInterval(() => {
        if (window.google && window.google.maps && window.google.maps.places) {
          clearInterval(checkLoaded);
          setIsScriptLoaded(true);
          setIsLoading(false);
          setTimeout(initializeComponents, 100);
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
      setTimeout(initializeComponents, 100);
    };
    
    script.onerror = () => {
      console.error('Failed to load Google Maps script');
      setIsLoading(false);
    };

    document.head.appendChild(script);
  };

  const initializeComponents = () => {
    if (!isScriptLoaded || !window.google || !window.google.maps || !window.google.maps.places) {
      console.error('Google Maps API not ready');
      return;
    }

    if (!inputRef.current || !mapRef.current) {
      console.error('Refs not ready');
      return;
    }

    try {
      console.log('Initializing Google Maps components...');

      // Initialize map
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 19.0760, lng: 72.8777 }, // Mumbai coordinates
        zoom: 13,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });

      // Initialize marker
      const markerInstance = new window.google.maps.Marker({
        map: mapInstance,
        draggable: true,
        position: { lat: 19.0760, lng: 72.8777 }
      });

      // Initialize autocomplete
      const autocompleteInstance = new window.google.maps.places.Autocomplete(
        inputRef.current,
        {
          types: ['establishment', 'geocode'],
          componentRestrictions: { country: 'in' }
        }
      );

      // Handle place selection
      autocompleteInstance.addListener('place_changed', () => {
        const place = autocompleteInstance.getPlace();
        
        if (!place.geometry || !place.geometry.location) {
          console.error('No geometry found for the selected place');
          return;
        }

        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        const address = place.formatted_address || place.name || '';

        console.log('Place selected:', { address, lat, lng });

        // Update map and marker
        mapInstance.setCenter({ lat, lng });
        mapInstance.setZoom(15);
        markerInstance.setPosition({ lat, lng });

        // Call onChange callback
        onChange(address, lat, lng);
      });

      // Handle marker drag
      markerInstance.addListener('dragend', () => {
        const position = markerInstance.getPosition();
        const lat = position.lat();
        const lng = position.lng();

        console.log('Marker dragged to:', { lat, lng });

        // Reverse geocoding to get address
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ location: { lat, lng } }, (results: any, status: any) => {
          if (status === 'OK' && results[0]) {
            const address = results[0].formatted_address;
            if (inputRef.current) {
              inputRef.current.value = address;
            }
            onChange(address, lat, lng);
          }
        });
      });

      setMap(mapInstance);
      setMarker(markerInstance);
      setAutocomplete(autocompleteInstance);

      console.log('Google Maps components initialized successfully');

    } catch (error) {
      console.error('Error initializing Google Maps:', error);
    }
  };

  // Update map when value changes externally
  useEffect(() => {
    if (inputRef.current && value !== inputRef.current.value) {
      inputRef.current.value = value;
    }
  }, [value]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="relative">
          <input
            type="text"
            disabled
            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg bg-gray-50"
            placeholder="Loading Google Maps..."
          />
          <Loader className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 animate-spin" size={20} />
        </div>
        <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <Loader className="text-gray-400 animate-spin mx-auto mb-2" size={32} />
            <p className="text-gray-500 text-sm">Loading Google Maps...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isScriptLoaded) {
    return (
      <div className="space-y-4">
        <div className="relative">
          <input
            type="text"
            disabled
            className="w-full px-4 py-3 pl-12 border border-red-300 rounded-lg bg-red-50"
            placeholder="Failed to load Google Maps"
          />
          <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-red-400" size={20} />
        </div>
        <div className="h-48 bg-red-50 rounded-lg flex items-center justify-center border border-red-200">
          <div className="text-center">
            <MapPin className="text-red-400 mx-auto mb-2" size={32} />
            <p className="text-red-600 text-sm">Google Maps failed to load</p>
            <p className="text-red-500 text-xs mt-1">Please check your internet connection</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          className={`w-full px-4 py-3 pl-12 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent ${
            error ? 'border-red-300 bg-red-50' : 'border-gray-300'
          }`}
        />
        <MapPin className={`absolute left-4 top-1/2 transform -translate-y-1/2 ${
          error ? 'text-red-400' : 'text-gray-400'
        }`} size={20} />
      </div>
      
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
      
      <div 
        ref={mapRef} 
        className="h-48 w-full rounded-lg border border-gray-300 bg-gray-100"
        style={{ minHeight: '200px' }}
      />
      
      <p className="text-xs text-gray-500">
        Search for your address above or drag the pin on the map to set your exact location.
      </p>
    </div>
  );
};

export default GoogleMapsInput;