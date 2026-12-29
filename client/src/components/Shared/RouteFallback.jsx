import Loader from "./Loader";

export default function RouteFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <Loader />
    </div>
  );
}
