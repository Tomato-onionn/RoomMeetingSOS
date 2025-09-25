import { useContext } from "react";
import { WebRTCContext } from "../contexts/WebRTCContext";

export default function useRTC() {
  return useContext(WebRTCContext);
}
