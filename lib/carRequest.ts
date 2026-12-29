/* Options for the hero search (components/booking/AvailabilitySearchForm.tsx),
   and the request step on /availability (app/actions/carRequest.ts). */
export const REQUEST_SERVICES = ['Self-drive', 'With a driver', 'Airport pickup'] as const;
export type RequestService = (typeof REQUEST_SERVICES)[number];

export const REQUEST_CAR_TYPES = ['Any', 'SUV', 'Sedan', 'Crossover', 'Wagon', 'Hatchback', 'Van'] as const;
