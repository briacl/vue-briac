import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Providers } from "./Providers";
import IndexPage from "./Pages/IndexPage";
import IdeeA from "./Pages/IdeeA";
import IdeeB from "./Pages/IdeeB";
import IdeeC from "./Pages/IdeeC";

export default function App() {
    return (
        <Providers>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<IndexPage />} />
                    <Route path="/idee-a" element={<IdeeA />} />
                    <Route path="/idee-b" element={<IdeeB />} />
                    <Route path="/idee-c" element={<IdeeC />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </Providers>
    );
}
