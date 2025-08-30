// Carbon emission factors (kg CO2 per unit)
const EMISSION_FACTORS = {
  transport: {
    car: 0.21, // kg CO2 per km
    bus: 0.089, // kg CO2 per km
    train: 0.041, // kg CO2 per km
    plane: 0.255, // kg CO2 per km
    motorcycle: 0.113, // kg CO2 per km
    bike: 0, // kg CO2 per km
    walk: 0, // kg CO2 per km
  },
  electricity: {
    residential: 0.92, // kg CO2 per kWh (average grid)
    renewable: 0.02, // kg CO2 per kWh
    natural_gas: 0.18, // kg CO2 per kWh
    coal: 1.05, // kg CO2 per kWh
  },
  food: {
    beef: 27, // kg CO2 per kg
    pork: 12.1, // kg CO2 per kg
    chicken: 6.9, // kg CO2 per kg
    fish: 6.1, // kg CO2 per kg
    dairy: 3.2, // kg CO2 per kg
    vegetables: 2.0, // kg CO2 per kg
    fruits: 1.1, // kg CO2 per kg
    grains: 2.7, // kg CO2 per kg
  },
  waste: {
    general: 0.5, // kg CO2 per kg
    recycling: 0.1, // kg CO2 per kg
    composting: 0.05, // kg CO2 per kg
    electronic: 2.0, // kg CO2 per kg
  },
};

export interface CarbonCalculationInput {
  category: string;
  subcategory: string;
  amount: number;
  unit: string;
}

export interface CarbonCalculationResult {
  co2Emissions: number;
  unit: string;
  calculation: string;
}

export class CarbonCalculator {
  static calculate(input: CarbonCalculationInput): CarbonCalculationResult {
    const { category, subcategory, amount, unit } = input;
    
    let co2Emissions = 0;
    let calculation = '';

    switch (category) {
      case 'transport':
        if (EMISSION_FACTORS.transport[subcategory as keyof typeof EMISSION_FACTORS.transport] !== undefined) {
          const factor = EMISSION_FACTORS.transport[subcategory as keyof typeof EMISSION_FACTORS.transport];
          co2Emissions = amount * factor;
          calculation = `${amount} ${unit} × ${factor} kg CO₂/${unit} = ${co2Emissions.toFixed(3)} kg CO₂`;
        }
        break;
      
      case 'electricity':
        if (EMISSION_FACTORS.electricity[subcategory as keyof typeof EMISSION_FACTORS.electricity] !== undefined) {
          const factor = EMISSION_FACTORS.electricity[subcategory as keyof typeof EMISSION_FACTORS.electricity];
          co2Emissions = amount * factor;
          calculation = `${amount} ${unit} × ${factor} kg CO₂/${unit} = ${co2Emissions.toFixed(3)} kg CO₂`;
        }
        break;
      
      case 'food':
        if (EMISSION_FACTORS.food[subcategory as keyof typeof EMISSION_FACTORS.food] !== undefined) {
          const factor = EMISSION_FACTORS.food[subcategory as keyof typeof EMISSION_FACTORS.food];
          co2Emissions = amount * factor;
          calculation = `${amount} ${unit} × ${factor} kg CO₂/${unit} = ${co2Emissions.toFixed(3)} kg CO₂`;
        }
        break;
      
      case 'waste':
        if (EMISSION_FACTORS.waste[subcategory as keyof typeof EMISSION_FACTORS.waste] !== undefined) {
          const factor = EMISSION_FACTORS.waste[subcategory as keyof typeof EMISSION_FACTORS.waste];
          co2Emissions = amount * factor;
          calculation = `${amount} ${unit} × ${factor} kg CO₂/${unit} = ${co2Emissions.toFixed(3)} kg CO₂`;
        }
        break;
      
      default:
        throw new Error(`Unknown category: ${category}`);
    }

    return {
      co2Emissions,
      unit: 'kg CO₂',
      calculation,
    };
  }

  static getAvailableOptions() {
    return {
      transport: {
        car: { unit: 'km', label: 'Car (gasoline)' },
        bus: { unit: 'km', label: 'Public Bus' },
        train: { unit: 'km', label: 'Train' },
        plane: { unit: 'km', label: 'Airplane' },
        motorcycle: { unit: 'km', label: 'Motorcycle' },
        bike: { unit: 'km', label: 'Bicycle' },
        walk: { unit: 'km', label: 'Walking' },
      },
      electricity: {
        residential: { unit: 'kWh', label: 'Residential (grid average)' },
        renewable: { unit: 'kWh', label: 'Renewable energy' },
        natural_gas: { unit: 'kWh', label: 'Natural gas' },
        coal: { unit: 'kWh', label: 'Coal power' },
      },
      food: {
        beef: { unit: 'kg', label: 'Beef' },
        pork: { unit: 'kg', label: 'Pork' },
        chicken: { unit: 'kg', label: 'Chicken' },
        fish: { unit: 'kg', label: 'Fish' },
        dairy: { unit: 'kg', label: 'Dairy products' },
        vegetables: { unit: 'kg', label: 'Vegetables' },
        fruits: { unit: 'kg', label: 'Fruits' },
        grains: { unit: 'kg', label: 'Grains' },
      },
      waste: {
        general: { unit: 'kg', label: 'General waste' },
        recycling: { unit: 'kg', label: 'Recycling' },
        composting: { unit: 'kg', label: 'Composting' },
        electronic: { unit: 'kg', label: 'Electronic waste' },
      },
    };
  }
}
