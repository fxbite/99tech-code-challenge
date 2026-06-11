import React, { useMemo } from 'react';

// Assuming standard imports for these hooks and components
// Modify if they are located elsewhere in the project
import { useWalletBalances, usePrices } from '../hooks'; // hypothetical path
import { WalletRow } from '../components'; // hypothetical path
import { BoxProps } from '../types'; // hypothetical path or UI library

// 1. Defined blockchain union type for strict type safety
type Blockchain = 'Osmosis' | 'Ethereum' | 'Arbitrum' | 'Zilliqa' | 'Neo';

// 2. Corrected interface definitions
interface WalletBalance {
  blockchain: Blockchain;
  currency: string;
  amount: number;
}

interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
}

interface Props extends BoxProps {
  // Add any additional props if required
}

// 3. Moved getPriority outside the component to avoid recreating it on every render.
// Also replaced the slow switch statement logic with a constant lookup object.
const BLOCKCHAIN_PRIORITIES: Record<Blockchain | string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

const getPriority = (blockchain: Blockchain | string): number => {
  return BLOCKCHAIN_PRIORITIES[blockchain] ?? -99;
};

export const WalletPage: React.FC<Props> = (props: Props) => {
  const { children, ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  // 4. Cleaned up filtering and sorting logic
  // Removed "prices" from dependency list since it is not used here.
  const sortedBalances = useMemo(() => {
    return balances
      .filter((balance: WalletBalance) => {
        const priority = getPriority(balance.blockchain);
        // Kept positive balances (> 0) belonging to prioritized blockchains
        return priority > -99 && balance.amount > 0;
      })
      .sort((lhs: WalletBalance, rhs: WalletBalance) => {
        const leftPriority = getPriority(lhs.blockchain);
        const rightPriority = getPriority(rhs.blockchain);
        return rightPriority - leftPriority; // Simplified descending order sort
      });
  }, [balances]);

  // 5. Combined map transforms to optimize performance and prevent runtime bugs
  const formattedBalances: FormattedWalletBalance[] = useMemo(() => {
    return sortedBalances.map((balance: WalletBalance) => ({
      ...balance,
      // Specified decimal points for standard cryptocurrency formatting
      formatted: balance.amount.toFixed(6),
    }));
  }, [sortedBalances]);

  // 6. Correctly mapped formattedBalances instead of sortedBalances
  // Replaced array index key with a stable unique key (currency symbol)
  const rows = formattedBalances.map((balance: FormattedWalletBalance) => {
    const usdValue = (prices[balance.currency] || 0) * balance.amount;
    return (
      <WalletRow
        key={balance.currency}
        amount={balance.amount}
        usdValue={usdValue}
        formattedAmount={balance.formatted}
      />
    );
  });

  return (
    <div {...rest}>
      {rows}
    </div>
  );
};
