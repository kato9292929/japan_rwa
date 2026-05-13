export default function Footer() {
  return (
    <footer className="border-t border-dark-600 bg-dark-800/50 py-6 mt-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-gray-500">Japan Real Estate Agent</span>
            <span>·</span>
            <span>Powered by x402 Protocol</span>
            <span>·</span>
            <span>Base Network (eip155:8453)</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/.well-known/x402.json"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gold-500 transition-colors"
            >
              x402 Discovery
            </a>
            <span>·</span>
            <span>Data: 国土交通省 · 総務省 · e-Stat</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
