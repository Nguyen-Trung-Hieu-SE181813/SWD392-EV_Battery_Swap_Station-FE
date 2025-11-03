import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BatteryManagement from './pages/staff/BatteryManagement.jsx';


export default function Router() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/batterymanagement" element={<BatteryManagement />} />
            </Routes>
        </BrowserRouter>
    );
}