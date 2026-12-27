export interface Buyer {
  id: string;
  name: string;
  type: string;
  area: string;
  address: string;
  phone: string;
  distanceKm: number;
  pricePerKg: number;
  vegetables: string[];
  pickupAvailable: boolean;
}

export interface MatchedBuyer extends Buyer {
  /** Adjusted distance so results feel responsive to the farmer's entered location */
  displayDistanceKm: number;
  /** Whether this buyer specifically lists the farmer's vegetable */
  buysExactCrop: boolean;
}

export const QUICK_VEGETABLES = [
  'Tomatoes',
  'Onions',
  'Potatoes',
  'Carrots',
  'Cabbage',
  'Spinach',
];

export const SAMPLE_BUYERS: Buyer[] = [
  {
    id: 'buyer-1',
    name: 'Trivenipuram Sabzi Mandi Traders',
    type: 'Local Mandi',
    area: 'Trivenipuram',
    address: 'Main Market Road, Trivenipuram, Jhunsi, Prayagraj',
    phone: '+91 98000 00101',
    distanceKm: 1.4,
    pricePerKg: 32,
    vegetables: ['Tomatoes', 'Onions', 'Peppers', 'Cucumbers'],
    pickupAvailable: true,
  },
  {
    id: 'buyer-2',
    name: 'Awas Vikas Kitchen Supplies',
    type: 'Restaurant Buyer',
    area: 'Awas Vikas Colony',
    address: 'Sector 2, Awas Vikas Colony, Jhunsi, Prayagraj',
    phone: '+91 98000 00102',
    distanceKm: 2.3,
    pricePerKg: 42,
    vegetables: ['Tomatoes', 'Spinach', 'Carrots', 'Lettuce'],
    pickupAvailable: false,
  },
  {
    id: 'buyer-3',
    name: 'Andawa Kisan Co-op',
    type: 'Wholesale Co-op',
    area: 'Andawa',
    address: 'Near Andawa Crossing, GT Road, Jhunsi, Prayagraj',
    phone: '+91 98000 00103',
    distanceKm: 3.1,
    pricePerKg: 26,
    vegetables: ['Potatoes', 'Onions', 'Cabbage', 'Carrots'],
    pickupAvailable: true,
  },
  {
    id: 'buyer-4',
    name: 'Chhatnag Fresh Bazaar',
    type: 'Neighborhood Grocery',
    area: 'Chhatnag',
    address: 'Near Chhatnag Road, Jhunsi, Prayagraj',
    phone: '+91 98000 00104',
    distanceKm: 1.9,
    pricePerKg: 34,
    vegetables: ['Potatoes', 'Tomatoes', 'Spinach', 'Broccoli'],
    pickupAvailable: false,
  },
  {
    id: 'buyer-5',
    name: 'Haveliya Sabzi Kendra',
    type: 'Wholesale Buyer',
    area: 'Haveliya',
    address: 'Near Haveliya Temple Road, Jhunsi, Prayagraj',
    phone: '+91 98000 00105',
    distanceKm: 2.7,
    pricePerKg: 29,
    vegetables: ['Cabbage', 'Potatoes', 'Onions', 'Cauliflower'],
    pickupAvailable: true,
  },
  {
    id: 'buyer-6',
    name: 'Azad Nagar Vegetable Stall',
    type: 'Local Market',
    area: 'Azad Nagar',
    address: 'Azad Nagar Main Lane, Jhunsi, Prayagraj',
    phone: '+91 98000 00106',
    distanceKm: 1.2,
    pricePerKg: 38,
    vegetables: ['Spinach', 'Carrots', 'Tomatoes', 'Cucumbers'],
    pickupAvailable: false,
  },
  {
    id: 'buyer-7',
    name: 'Sahson Road Cold Storage',
    type: 'Bulk Distributor',
    area: 'Sahson Road',
    address: 'Near Sahson Crossing, Jhunsi, Prayagraj',
    phone: '+91 98000 00107',
    distanceKm: 4.5,
    pricePerKg: 24,
    vegetables: ['Onions', 'Potatoes', 'Carrots', 'Garlic'],
    pickupAvailable: true,
  },
  {
    id: 'buyer-8',
    name: 'Shastri Bridge Green Mart',
    type: 'Retail Store',
    area: 'Shastri Bridge',
    address: 'Near Shastri Bridge East End, Jhunsi, Prayagraj',
    phone: '+91 98000 00108',
    distanceKm: 2.8,
    pricePerKg: 45,
    vegetables: ['Spinach', 'Tomatoes', 'Peppers', 'Herbs'],
    pickupAvailable: false,
  },
  {
    id: 'buyer-9',
    name: 'Kohna Produce Depot',
    type: 'Wholesale Market',
    area: 'Kohna',
    address: 'Kohna Main Road, Jhunsi, Prayagraj',
    phone: '+91 98000 00109',
    distanceKm: 3.4,
    pricePerKg: 28,
    vegetables: ['Cabbage', 'Cauliflower', 'Potatoes', 'Onions'],
    pickupAvailable: true,
  },
];

/**
 * Simple deterministic hash so the same location text always gives
 * consistent sample distances, while different locations shift them slightly.
 */
function textHash(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) % 1000;
  }
  return hash;
}

/**
 * Picks the 3 closest matching buyers from SAMPLE_BUYERS.
 */
export function findNearbyBuyers(
  vegetableInput: string,
  locationInput: string
): MatchedBuyer[] {
  const cleanVeg = vegetableInput.trim().toLowerCase();
  const cleanLoc = locationInput.trim().toLowerCase();
  const locSeed = textHash(cleanLoc);

  const scored = SAMPLE_BUYERS.map((buyer, index) => {
    const buysExactCrop = buyer.vegetables.some((item) => {
      const lowerItem = item.toLowerCase();
      return (
        lowerItem.includes(cleanVeg) ||
        cleanVeg.includes(lowerItem) ||
        (cleanVeg.length >= 3 && lowerItem.startsWith(cleanVeg.slice(0, 3)))
      );
    });

    const matchesArea =
      cleanLoc.length > 0 &&
      (buyer.area.toLowerCase().includes(cleanLoc) ||
        cleanLoc.includes(buyer.area.toLowerCase()));

    // Small repeatable distance offset based on location input
    const offset = (((locSeed + index * 17) % 35) / 10) * (matchesArea ? 0.25 : 1);
    const displayDistanceKm = Math.max(
      0.8,
      Math.round((buyer.distanceKm + (matchesArea ? -0.6 : offset)) * 10) / 10
    );

    return {
      ...buyer,
      displayDistanceKm,
      buysExactCrop,
      matchesArea,
    };
  });

  // Sort by: buyers that match the crop first, then matching area, then shortest distance
  scored.sort((a, b) => {
    if (a.buysExactCrop !== b.buysExactCrop) {
      return a.buysExactCrop ? -1 : 1;
    }
    if (a.matchesArea !== b.matchesArea) {
      return a.matchesArea ? -1 : 1;
    }
    return a.displayDistanceKm - b.displayDistanceKm;
  });

  return scored.slice(0, 3).map(({ matchesArea: _matchesArea, ...buyer }) => buyer);
}
