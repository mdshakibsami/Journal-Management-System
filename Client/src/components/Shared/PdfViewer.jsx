export default function PdfViewer({ url, title = "PDF Viewer", className = "" }) {
  if (!url) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center text-gray-500 ${className}`}
      >
        No PDF available
      </div>
    );
  }

  return (
    <iframe
      src={url}
      title={title}
      className={`w-full h-full border-0 ${className}`}
    />
  );
}