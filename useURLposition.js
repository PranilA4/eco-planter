import { useSearchParams } from "react-router-dom";

export function useURLposition() {
  const [searchParams] = useSearchParams();

  const lat = searchParams.get("latitude");
  const lng = searchParams.get("longitude");

  return {
    lat: lat ? Number(lat) : null,
    lng: lng ? Number(lng) : null,
  };
}
