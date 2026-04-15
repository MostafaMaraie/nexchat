import { useContext } from "react";
import { SocketContext } from "../context/socketContextDef.js";

const useSocket = () => useContext(SocketContext);

export default useSocket;
