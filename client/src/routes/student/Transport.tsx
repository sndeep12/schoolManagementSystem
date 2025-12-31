import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bus, MapPin, Calendar } from 'lucide-react';
import { useCurrentStudent } from '../../hooks/useCurrentStudent';

interface RouteStop {
    stopId: number;
    stopName: string;
    pickupTime: string;
    distance: number;
}

interface RouteData {
    routeId: number;
    title: string;
    vehicle: {
        vehicleNumber: string;
        vehicleModel: string;
        driverName: string;
        driverLicense: string;
        driverContact: string;
        yearMade: number;
    };
    stops: RouteStop[];
}

export default function Transport() {
    const { studentId, isLoading: contextLoading } = useCurrentStudent();
    const [route, setRoute] = useState<RouteData | null>(null);
    const [loading, setLoading] = useState(true);
    const { token } = useAuth();
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5243/api';

    useEffect(() => {
        if (contextLoading) return;
        fetchRoute();
    }, [studentId, contextLoading]);

    const fetchRoute = async () => {
        setLoading(true);
        try {
            const url = `${API_URL}/Transport/route?studentId=${studentId || ''}`;
            const res = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setRoute(await res.json());
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading Transport Details...</div>;
    if (!route) return <div className="p-8 text-center text-gray-500">No transport route assigned.</div>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Transport Routes</h1>

            {/* Header Card matching screenshot */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8 flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-64 h-40 bg-yellow-400 rounded-lg flex items-center justify-center shrink-0">
                    <img
                        src="https://cdn-icons-png.flaticon.com/512/3448/3448339.png"
                        className="h-32 object-contain opacity-90"
                        alt="School Bus"
                        onError={(e) => (e.currentTarget.src = "")} // Fallback if image fails
                    />
                    {!route.vehicle && <Bus size={64} className="text-white" />}
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <h2 className="text-xl font-bold text-gray-800">Route Title: {route.title}</h2>
                        <div className="text-sm text-gray-600">
                            <p><span className="font-semibold">Vehicle Number:</span> {route.vehicle.vehicleNumber}</p>
                            <p><span className="font-semibold">Driver Name:</span> {route.vehicle.driverName}</p>
                        </div>
                    </div>

                    <div className="space-y-2 md:pt-8">
                        <div className="text-sm text-gray-600">
                            <p><span className="font-semibold">Vehicle Model:</span> {route.vehicle.vehicleModel}</p>
                            <p><span className="font-semibold">Driver Licence:</span> {route.vehicle.driverLicense}</p>
                        </div>
                    </div>

                    <div className="space-y-2 md:pt-8">
                        <div className="text-sm text-gray-600">
                            <p><span className="font-semibold">Made:</span> {route.vehicle.yearMade}</p>
                            <p><span className="font-semibold">Driver Contact:</span> {route.vehicle.driverContact}</p>
                        </div>
                    </div>
                </div>
            </div>

            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
                Pickup Point List
                <div className="ml-auto flex gap-2">
                    <button className="p-1 bg-gray-300 rounded hover:bg-gray-400">&lt;</button>
                    <button className="p-1 bg-gray-300 rounded hover:bg-gray-400">&gt;</button>
                </div>
            </h2>

            {/* Timeline View */}
            <div className="relative pt-8 pb-12 overflow-x-auto">
                {/* Horizontal Line */}
                <div className="absolute top-24 left-0 w-full h-1 bg-gray-600" style={{ zIndex: 0 }}></div>

                <div className="flex justify-between items-start min-w-[800px] relative z-10">
                    {route.stops.map((stop) => {
                        // Highlight "Brooklyn South" as per screenshot (index 2 / 3rd item)
                        const isActive = stop.stopName === "Brooklyn South";

                        return (
                            <div key={stop.stopId} className="flex flex-col items-center w-64 relative">
                                {/* Card above line */}
                                <div className={`w-full p-4 rounded mb-8 text-sm relative ${isActive ? 'bg-[#9acd32]' : 'bg-[#fff4e6]'} shadow-sm`}>
                                    <h3 className="font-bold mb-2">{stop.stopName}</h3>
                                    <div className="text-xs space-y-1">
                                        <div className="flex items-center gap-1">
                                            <MapPin size={12} /> Distance (km): {stop.distance.toFixed(1)}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar size={12} /> Pickup Time: {stop.pickupTime}
                                        </div>
                                    </div>
                                    {/* Triangle pointer */}
                                    <div className={`absolute -bottom-2 left-4 w-4 h-4 transform rotate-45 ${isActive ? 'bg-[#9acd32]' : 'bg-[#fff4e6]'}`}></div>
                                </div>

                                {/* Pin on the line */}
                                <div className={`w-8 h-8 rounded-full border-4 border-white flex items-center justify-center -mt-9 z-20
                                    ${isActive ? 'bg-[#9acd32] text-white shadow-lg scale-110' : 'bg-orange-400 text-white'}`}>
                                    <MapPin size={16} fill="currentColor" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
