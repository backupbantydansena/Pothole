import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, HeatmapLayer } from '@react-google-maps/api';
import axios from 'axios';

const containerStyle = {
    width: '100%',
    height: '80vh'
};

const center = {
    lat: 20.5937, // Default center (India or user's city)
    lng: 78.9629
};

// Replace with your actual Google Maps API Key
const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';

const Dashboard = () => {
    const [heatmapData, setHeatmapData] = useState([]);

    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/complaints');
                const points = response.data.map(complaint => ({
                    location: new window.google.maps.LatLng(complaint.location.lat, complaint.location.lng),
                    weight: 1
                }));
                setHeatmapData(points);
            } catch (error) {
                console.error('Error fetching complaints:', error);
            }
        };

        fetchComplaints();
    }, []);

    return (
        <div>
            <h2>Pothole Density Heatmap</h2>
            <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY} libraries={['visualization']}>
                <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={center}
                    zoom={5}
                >
                    {heatmapData.length > 0 && (
                        <HeatmapLayer data={heatmapData} />
                    )}
                </GoogleMap>
            </LoadScript>
        </div>
    );
};

export default Dashboard;
