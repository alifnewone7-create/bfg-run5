export default function Download() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <a
        href="/source-download/source.zip"
        download="source.zip"
        data-testid="download-source-button"
        className="px-6 py-3 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700"
      >
        Download Source Code
      </a>
    </div>
  );
}
