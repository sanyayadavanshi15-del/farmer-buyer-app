import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  Sprout,
} from 'lucide-react';
import {
  QUICK_VEGETABLES,
  findNearbyBuyers,
  type MatchedBuyer,
} from './data/sampleBuyers';

interface SearchSummary {
  vegetable: string;
  quantity: number;
  location: string;
}

interface FormErrors {
  vegetable?: string;
  quantity?: string;
  location?: string;
}

export default function App() {
  const [vegetable, setVegetable] = useState('');
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const [results, setResults] = useState<MatchedBuyer[] | null>(null);
  const [summary, setSummary] = useState<SearchSummary | null>(null);
  const [revealedBuyerId, setRevealedBuyerId] = useState<string | null>(null);
  const [copiedBuyerId, setCopiedBuyerId] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedVeg = vegetable.trim();
    const trimmedLoc = location.trim();
    const parsedQty = Number(quantity);

    if (!trimmedVeg) {
      nextErrors.vegetable = 'Please enter a vegetable name.';
    }
    if (!quantity.trim() || Number.isNaN(parsedQty) || parsedQty <= 0) {
      nextErrors.quantity = 'Please enter a quantity greater than 0.';
    }
    if (!trimmedLoc) {
      nextErrors.location = 'Please enter your village, town, or city.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const matched = findNearbyBuyers(trimmedVeg, trimmedLoc);
    setResults(matched);
    setSummary({
      vegetable: trimmedVeg,
      quantity: parsedQty,
      location: trimmedLoc,
    });
    setRevealedBuyerId(null);
    setCopiedBuyerId(null);
  }

  function handleReset() {
    setVegetable('');
    setQuantity('');
    setLocation('');
    setErrors({});
    setResults(null);
    setSummary(null);
    setRevealedBuyerId(null);
    setCopiedBuyerId(null);
  }

  function handleQuickSelect(name: string) {
    setVegetable(name);
    if (errors.vegetable) {
      setErrors((prev) => ({ ...prev, vegetable: undefined }));
    }
  }

  async function handleCopyPhone(buyerId: string, phone: string) {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedBuyerId(buyerId);
      window.setTimeout(() => {
        setCopiedBuyerId((current) => (current === buyerId ? null : current));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in some restricted frames
    }
  }

  const hasContent =
    vegetable.length > 0 ||
    quantity.length > 0 ||
    location.length > 0 ||
    results !== null;

  return (
    <div className="min-h-screen bg-[#f6f7f5] text-[#18201b] flex flex-col">
      {/* Simple top bar */}
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            className="text-lg font-bold tracking-tight text-[#14532d] whitespace-nowrap shrink-0"
          >
            FreshBuyer
          </a>
          {hasContent && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-stone-700 hover:text-stone-950 hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Start Over</span>
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
        <div className="mb-8 sm:mb-10 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#18201b] leading-tight [text-wrap:balance]">
            Find nearby vegetable buyers
          </h1>
          <p className="mt-2.5 text-base text-stone-600 leading-relaxed">
            Enter your vegetable, how much you want to sell, and your location.
            Click the button to see 3 sample buyers near you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Farmer Input Form */}
          <section
            aria-label="Harvest details"
            className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 sm:p-7"
          >
            <h2 className="text-lg font-semibold text-[#18201b] mb-5">
              Your Harvest Details
            </h2>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Vegetable Name */}
              <div>
                <label
                  htmlFor="vegetable"
                  className="block text-sm font-medium text-stone-800 mb-1.5"
                >
                  Vegetable name
                </label>
                <input
                  id="vegetable"
                  type="text"
                  list="vegetable-suggestions"
                  value={vegetable}
                  onChange={(e) => {
                    setVegetable(e.target.value);
                    if (errors.vegetable) {
                      setErrors((prev) => ({ ...prev, vegetable: undefined }));
                    }
                  }}
                  placeholder="For example: Tomatoes"
                  autoComplete="off"
                  className={`w-full h-12 px-3.5 rounded-lg border text-base text-[#18201b] placeholder:text-stone-400 bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                    errors.vegetable
                      ? 'border-red-500'
                      : 'border-stone-300 hover:border-stone-400'
                  }`}
                />
                <datalist id="vegetable-suggestions">
                  {QUICK_VEGETABLES.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>

                {/* Quick select buttons for beginners */}
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-500">
                  <span>Quick pick:</span>
                  {QUICK_VEGETABLES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleQuickSelect(item)}
                      className={`underline-offset-2 hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] rounded ${
                        vegetable.toLowerCase() === item.toLowerCase()
                          ? 'text-[#14532d] font-semibold underline'
                          : 'text-stone-600 hover:text-[#14532d]'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                {errors.vegetable && (
                  <p className="mt-1.5 text-sm text-red-700" role="alert">
                    {errors.vegetable}
                  </p>
                )}
              </div>

              {/* Quantity */}
              <div>
                <label
                  htmlFor="quantity"
                  className="block text-sm font-medium text-stone-800 mb-1.5"
                >
                  Quantity (kg)
                </label>
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  step="any"
                  inputMode="decimal"
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    if (errors.quantity) {
                      setErrors((prev) => ({ ...prev, quantity: undefined }));
                    }
                  }}
                  placeholder="For example: 50"
                  className={`w-full h-12 px-3.5 rounded-lg border text-base text-[#18201b] tabular-nums placeholder:text-stone-400 bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                    errors.quantity
                      ? 'border-red-500'
                      : 'border-stone-300 hover:border-stone-400'
                  }`}
                />
                {errors.quantity && (
                  <p className="mt-1.5 text-sm text-red-700" role="alert">
                    {errors.quantity}
                  </p>
                )}
              </div>

              {/* Location */}
              <div>
                <label
                  htmlFor="location"
                  className="block text-sm font-medium text-stone-800 mb-1.5"
                >
                  Your location
                </label>
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location) {
                      setErrors((prev) => ({ ...prev, location: undefined }));
                    }
                  }}
                  placeholder="For example: Trivenipuram, Jhunsi"
                  className={`w-full h-12 px-3.5 rounded-lg border text-base text-[#18201b] placeholder:text-stone-400 bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                    errors.location
                      ? 'border-red-500'
                      : 'border-stone-300 hover:border-stone-400'
                  }`}
                />
                {errors.location && (
                  <p className="mt-1.5 text-sm text-red-700" role="alert">
                    {errors.location}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 bg-[#166534] hover:bg-[#14532d] active:scale-[0.99] text-white text-base font-semibold rounded-lg transition-all inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#166534]"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Find 3 Nearby Buyers</span>
              </button>
            </form>
          </section>

          {/* Buyer Results */}
          <section aria-label="Nearby buyers" className="lg:col-span-7">
            {!results || !summary ? (
              <div className="border border-dashed border-stone-300 rounded-2xl p-8 sm:p-12 text-center bg-white/60">
                <div className="w-12 h-12 mx-auto rounded-full bg-stone-100 flex items-center justify-center text-[#166534] mb-4">
                  <Sprout className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-semibold text-[#18201b]">
                  Your 3 nearby buyers will appear here
                </h2>
                <p className="mt-2 text-sm text-stone-600 max-w-sm mx-auto leading-relaxed">
                  Fill out the three boxes and click{' '}
                  <span className="font-medium text-stone-800">
                    Find 3 Nearby Buyers
                  </span>{' '}
                  to see matching markets, shops, and estimated prices.
                </p>
              </div>
            ) : (
              <div>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-semibold text-[#18201b]">
                    3 Nearby Buyers
                  </h2>
                  <p className="text-sm text-stone-600">
                    For{' '}
                    <span className="font-medium text-stone-900 tabular-nums">
                      {summary.quantity} kg
                    </span>{' '}
                    of{' '}
                    <span className="font-medium text-stone-900">
                      {summary.vegetable}
                    </span>{' '}
                    near{' '}
                    <span className="font-medium text-stone-900">
                      {summary.location}
                    </span>
                  </p>
                </div>

                <ul className="space-y-4">
                  {results.map((buyer, index) => {
                    const estimatedTotal = (
                      buyer.pricePerKg * summary.quantity
                    ).toLocaleString('en-IN', {
                      maximumFractionDigits: 2,
                    });
                    const formattedUnitPrice = buyer.pricePerKg.toLocaleString(
                      'en-IN',
                      {
                        maximumFractionDigits: 2,
                      }
                    );
                    const isRevealed = revealedBuyerId === buyer.id;
                    const isCopied = copiedBuyerId === buyer.id;

                    return (
                      <li
                        key={buyer.id}
                        className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-semibold text-[#18201b]">
                              {index + 1}. {buyer.name}
                            </h3>
                            <p className="mt-1 text-sm text-stone-600">
                              <span>{buyer.type}</span>
                              <span aria-hidden="true" className="mx-1.5">
                                ·
                              </span>
                              <span className="tabular-nums font-medium text-stone-800">
                                {buyer.displayDistanceKm.toFixed(1)} km away
                              </span>
                              {buyer.pickupAvailable && (
                                <>
                                  <span aria-hidden="true" className="mx-1.5">
                                    ·
                                  </span>
                                  <span>Farm pickup available</span>
                                </>
                              )}
                            </p>
                          </div>

                          <div className="sm:text-right shrink-0">
                            <p className="text-xl font-bold text-[#14532d] tabular-nums">
                              ₹{formattedUnitPrice}
                              <span className="text-sm font-normal text-stone-500">
                                {' '}
                                / kg
                              </span>
                            </p>
                            <p className="text-xs text-stone-600 tabular-nums mt-0.5">
                              Est. total: ₹{estimatedTotal}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div className="space-y-1 text-sm text-stone-600">
                            <p className="flex items-center gap-1.5">
                              <MapPin
                                className="w-4 h-4 text-stone-400 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{buyer.address}</span>
                            </p>
                            <p>
                              <span className="text-stone-500">Buys: </span>
                              <span className="text-stone-800">
                                {buyer.vegetables.join(', ')}
                              </span>
                              {buyer.buysExactCrop && (
                                <span className="text-[#14532d] font-medium">
                                  {' '}
                                  — matches your crop
                                </span>
                              )}
                            </p>
                          </div>

                          <div className="shrink-0">
                            {isRevealed ? (
                              <div className="flex items-center gap-2">
                                <a
                                  href={`tel:${buyer.phone.replace(/[^\d+]/g, '')}`}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#166534] hover:bg-[#14532d] text-white text-sm font-medium tabular-nums transition-colors whitespace-nowrap"
                                >
                                  <Phone className="w-4 h-4" aria-hidden="true" />
                                  <span>{buyer.phone}</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopyPhone(buyer.id, buyer.phone)
                                  }
                                  aria-label={`Copy phone number for ${buyer.name}`}
                                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]"
                                >
                                  {isCopied ? (
                                    <Check
                                      className="w-4 h-4 text-[#166534]"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Copy className="w-4 h-4" aria-hidden="true" />
                                  )}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setRevealedBuyerId(buyer.id)}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 hover:border-stone-400 text-sm font-medium text-stone-900 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]"
                              >
                                <Phone className="w-4 h-4" aria-hidden="true" />
                                <span>Show Phone</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <p className="mt-4 text-xs text-stone-500">
                  These buyers, prices, distances, and phone numbers are sample
                  data for demonstration.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
