import { faker } from '@faker-js/faker';

// Types
export interface User {
  user_id: string;
  signup_date: string;
  location: string;
  signup_channel: 'Web' | 'Android' | 'iOS';
  age_group: '18-24' | '25-34' | '35-44' | '45+';
}

export interface Transaction {
  transaction_id: string;
  user_id: string;
  timestamp: string;
  amount: number;
  transaction_type: 'P2P Transfer' | 'Airtime' | 'Utility Bill' | 'Betting Wallet Top-up';
  payment_method: 'Bank Transfer' | 'Cards' | 'USSD';
}

export interface AppEvent {
  event_id: string;
  transaction_id: string;
  user_id: string;
  timestamp: string;
  step: 'Transaction_Initiated' | 'Payment_Method_Selected' | 'PIN_Entered' | 'Transaction_Success' | 'Transaction_Failed';
  failure_reason?: 'Insufficient_Funds' | 'System_Timeout' | 'Invalid_PIN' | 'Bank_Node_Down' | 'Issuer_Inoperative';
}

// Nigerian Context Constants
const LOCATIONS = ['Lagos', 'Abuja', 'Port Harcourt', 'Kano', 'Ibadan', 'Enugu', 'Kaduna', 'Benin City', 'Jos', 'Ilorin'];
const SIGNUP_CHANNELS = ['Web', 'Android', 'iOS'] as const;
const AGE_GROUPS = ['18-24', '25-34', '35-44', '45+'] as const;
const TRANSACTION_TYPES = ['P2P Transfer', 'Airtime', 'Utility Bill', 'Betting Wallet Top-up'] as const;
const PAYMENT_METHODS = ['Bank Transfer', 'Cards', 'USSD'] as const;
// Removed unused FAILURE_REASONS

export const generateUser = (): User => {
  return {
    user_id: faker.string.uuid(),
    signup_date: faker.date.past({ years: 2 }).toISOString(),
    location: faker.helpers.arrayElement(LOCATIONS),
    signup_channel: faker.helpers.arrayElement(SIGNUP_CHANNELS),
    age_group: faker.helpers.arrayElement(AGE_GROUPS),
  };
};

export const generateTransactionFunnel = (user: User): { transaction: Transaction | null, events: AppEvent[] } => {
  const transaction_id = faker.string.uuid();
  const startTime = faker.date.recent({ days: 1 });
  const events: AppEvent[] = [];

  // Step 1: Initiate
  events.push({
    event_id: faker.string.uuid(),
    transaction_id,
    user_id: user.user_id,
    timestamp: startTime.toISOString(),
    step: 'Transaction_Initiated',
  });

  // Decide if they abandon at step 1 (10% chance)
  if (faker.number.int({ min: 1, max: 100 }) <= 10) return { transaction: null, events };

  // Step 2: Select Payment Method
  const methodSelectionTime = new Date(startTime.getTime() + faker.number.int({ min: 2000, max: 15000 }));
  const payment_method = faker.helpers.arrayElement(PAYMENT_METHODS);
  events.push({
    event_id: faker.string.uuid(),
    transaction_id,
    user_id: user.user_id,
    timestamp: methodSelectionTime.toISOString(),
    step: 'Payment_Method_Selected',
  });

  // Decide if they abandon at step 2 (15% chance)
  if (faker.number.int({ min: 1, max: 100 }) <= 15) return { transaction: null, events };

  // Step 3: Enter PIN
  const pinEntryTime = new Date(methodSelectionTime.getTime() + faker.number.int({ min: 5000, max: 30000 }));
  events.push({
    event_id: faker.string.uuid(),
    transaction_id,
    user_id: user.user_id,
    timestamp: pinEntryTime.toISOString(),
    step: 'PIN_Entered',
  });

  // Determine Success or Failure (80% success)
  const isSuccess = faker.number.int({ min: 1, max: 100 }) <= 80;
  const finalTime = new Date(pinEntryTime.getTime() + faker.number.int({ min: 1000, max: 12000 }));
  
  let failure_reason = undefined;
  if (!isSuccess) {
    // Weighted failure reasons for realism
    const reasonWeights = [
      { weight: 40, value: 'Insufficient_Funds' },
      { weight: 25, value: 'System_Timeout' }, // NIBSS delay
      { weight: 20, value: 'Invalid_PIN' },
      { weight: 10, value: 'Bank_Node_Down' },
      { weight: 5, value: 'Issuer_Inoperative' },
    ] as const;
    
    // Quick weighted random selection
    let randomNum = faker.number.int({ min: 1, max: 100 });
    for (const item of reasonWeights) {
      randomNum -= item.weight;
      if (randomNum <= 0) {
        failure_reason = item.value;
        break;
      }
    }
  }

  events.push({
    event_id: faker.string.uuid(),
    transaction_id,
    user_id: user.user_id,
    timestamp: finalTime.toISOString(),
    step: isSuccess ? 'Transaction_Success' : 'Transaction_Failed',
    failure_reason,
  });

  // We only log a fact_transaction if the user at least submitted the payment (PIN entered)
  // Even failed transactions appear in fact_transactions with their failure status inferred from events, 
  // but to keep it simple, we record all attempted transactions.
  const transaction: Transaction = {
    transaction_id,
    user_id: user.user_id,
    timestamp: finalTime.toISOString(), // the time it finalized
    amount: faker.number.int({ min: 500, max: 150000 }), // NGN amount
    transaction_type: faker.helpers.arrayElement(TRANSACTION_TYPES),
    payment_method,
  };

  return { transaction, events };
};

export const exportToCSV = (data: any[], filename: string) => {
  if (!data || !data.length) return;
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(obj => 
    Object.values(obj).map(val => 
      typeof val === 'string' ? `"${val}"` : val
    ).join(',')
  ).join('\n');
  
  const csvContent = `${headers}\n${rows}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToJSON = (data: any, filename: string) => {
  if (!data) return;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
