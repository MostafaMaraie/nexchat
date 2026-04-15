import { createContext } from "react";

// Separated into its own file so SocketContext.jsx only exports a component,
// which keeps Vite's fast-refresh plugin happy.
export const SocketContext = createContext(null);
