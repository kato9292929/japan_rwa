export default function Header() {
  return (
    <header className="border-b border-dark-600 bg-dark-800/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-dark-900 font-bold text-sm">
              JR
            </div>
            <div>
              <div className="font-bold text-white leading-tight">
                Japan Real Estate Agent
              </div>
              <div className="text-xs text-gray-500 leading-tight">
                x402 Powered Research
              </div>
            </div>
          </div>

          {/* Right side badges */}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-dark-700 border border-dark-500 text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
              x402 Ready
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-dark-700 border border-dark-500 text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              Base Network
            </span>
            <a
              href="/.well-known/x402.json"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gold-500 hover:text-gold-400 transition-colors"
            >
              Discovery
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
