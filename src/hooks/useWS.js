import { useContext } from "react";
import { WebSocketContext } from "../contexts/WebSocketContext";

export default function useWS() {
  return useContext(WebSocketContext);
}
