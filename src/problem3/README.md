# Problem 3: Messy React - Analysis, Improvements, and Refactoring

This document details the issues, inefficiencies, and anti-patterns identified in the original React-TypeScript implementation of the `WalletPage` component, followed by their corresponding improvements and a fully refactored, type-safe version.

---

## 1. Identified Issues & Code Smells

### 1.1. Inefficient Filter & Sort Calculations (Dependency array issue)
* **Issue:** The `useMemo` block for `sortedBalances` depends on `[balances, prices]`. However, the variable `prices` is never referenced anywhere inside the memoization calculation.
* **Impact:** Every time currency prices update (which happens frequently in crypto feeds), the entire filtering and sorting logic runs again, causing unnecessary CPU cycles.
* **Improvement:** Remove `prices` from the dependency array, leaving only `[balances]`.

### 1.2. Inline Function Recreation (`getPriority`)
* **Issue:** The `getPriority` helper function is declared inside the component scope. 
* **Impact:** On every re-render of `WalletPage`, `getPriority` is recreated in memory.
* **Improvement:** Move `getPriority` outside the component scope. Since its priorities are static constants, it does not rely on any component props or state.

### 1.3. Suboptimal Lookup Mechanism
* **Issue:** The `getPriority` function uses a long, sequential `switch-case` statement.
* **Impact:** Multiple calls to `getPriority` inside both `.filter()` and `.sort()` operations result in $O(N)$ execution overhead.
* **Improvement:** Refactor the `switch` statement into a constant-time $O(1)$ Javascript object key lookup map (`BLOCKCHAIN_PRIORITIES`).

### 1.4. Logic Error in Filtering Balances
* **Issue:** The filter logic inside `sortedBalances` is incorrect and confusing:
  ```typescript
  const lhsPriority = getPriority(balance.blockchain);
  if (lhsPriority > -99) {
     if (balance.amount <= 0) {
       return true;
     }
  }
  return false;
  ```
  This retains balances whose amounts are **less than or equal to 0** (`balance.amount <= 0`). In a production wallet view, users expect to see tokens that they actually own (`amount > 0`). In addition, the variable is named `lhsPriority` but it is checking `balance` without reference to a right-hand-side counterpart, which is a conceptual slip.
* **Improvement:** Simplify the filtering statement to keep positive balances for recognized blockchains: `return priority > -99 && balance.amount > 0;`.

### 1.5. TypeScript Compilation Errors & Missing Type Definitions
* **Issue:** 
  1. The `WalletBalance` interface contains `currency` and `amount`, but misses the `blockchain` field accessed in `balance.blockchain`. This throws a compiler error.
  2. `getPriority` types `blockchain` as `any`, forfeiting TypeScript's type-safety benefits.
  3. The `Props` interface extends `BoxProps` without importing it, which can break compiles depending on the build setup.
* **Improvement:** 
  - Add `blockchain` to `WalletBalance`.
  - Type the blockchain parameter with a strict union type of supported networks (`'Osmosis' | 'Ethereum' | 'Arbitrum' | 'Zilliqa' | 'Neo'`).
  - Import `BoxProps` correctly from the UI library.

### 1.6. Mismatched Array Mapping (Runtime Bug)
* **Issue:** The variable `rows` maps over `sortedBalances` but types the iterator parameter as `FormattedWalletBalance` and attempts to read the `formatted` field:
  ```typescript
  const rows = sortedBalances.map((balance: FormattedWalletBalance, index: number) => { ... balance.formatted ... })
  ```
  However, `sortedBalances` contains raw `WalletBalance` elements. The `formattedBalances` array was created with the `.formatted` property, but it was completely ignored. This results in displaying `undefined` balances or breaking the renderer.
* **Improvement:** Update `rows` to map over the pre-calculated `formattedBalances` array instead.

### 1.7. Anti-Pattern: Using Array Index as React Key
* **Issue:** The component renders `WalletRow` components using `key={index}` (the array index).
* **Impact:** If the list is dynamically sorted, filtered, or updated, React will struggle to track node identity correctly, leading to UI rendering bugs and sluggish list performance.
* **Improvement:** Use a stable, unique identifier like `balance.currency` as the `key`.

### 1.8. Missing Decimal Precision in Formatting
* **Issue:** `balance.amount.toFixed()` is called without arguments, which truncates values to 0 decimal places by default. This makes it impossible to display partial/fractional cryptocurrency balances.
* **Improvement:** Specify decimal point precision (e.g. `.toFixed(6)` or pass a configuration variable).

---

## 2. Refactored Code

Here is the clean, performant, and type-safe refactored version of the component:

```tsx
import React, { useMemo } from 'react';
import { useWalletBalances, usePrices } from '../hooks'; // Hypothetical hooks path
import { WalletRow } from '../components'; // Hypothetical UI components path
import { BoxProps } from '../types'; // UI library box props type

// Strict union type for supported blockchains
type Blockchain = 'Osmosis' | 'Ethereum' | 'Arbitrum' | 'Zilliqa' | 'Neo';

// Base balance type from data source
interface WalletBalance {
  blockchain: Blockchain;
  currency: string;
  amount: number;
}

// Extended balance type incorporating formatted string for display
interface FormattedWalletBalance extends WalletBalance {
  formatted: string;
}

interface Props extends BoxProps {
  // Define component props here if necessary
}

// 1. Static lookup object for O(1) constant-time priority mapping
const BLOCKCHAIN_PRIORITIES: Record<Blockchain | string, number> = {
  Osmosis: 100,
  Ethereum: 50,
  Arbitrum: 30,
  Zilliqa: 20,
  Neo: 20,
};

// 2. Extracted utility function (independent of render cycles)
const getPriority = (blockchain: Blockchain | string): number => {
  return BLOCKCHAIN_PRIORITIES[blockchain] ?? -99;
};

export const WalletPage: React.FC<Props> = (props: Props) => {
  const { children, ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  // 3. Memoized filtering and sorting (only dependencies: balances)
  const sortedBalances = useMemo(() => {
    return balances
      .filter((balance: WalletBalance) => {
        const priority = getPriority(balance.blockchain);
        // Retain only prioritized blockchains with positive token balances
        return priority > -99 && balance.amount > 0;
      })
      .sort((lhs: WalletBalance, rhs: WalletBalance) => {
        const leftPriority = getPriority(lhs.blockchain);
        const rightPriority = getPriority(rhs.blockchain);
        return rightPriority - leftPriority; // Descending order
      });
  }, [balances]);

  // 4. Formatting step mapped properly from sorted balances
  const formattedBalances: FormattedWalletBalance[] = useMemo(() => {
    return sortedBalances.map((balance: WalletBalance) => ({
      ...balance,
      formatted: balance.amount.toFixed(6), // Display fractional cryptos accurately
    }));
  }, [sortedBalances]);

  // 5. Correctly mapping over formattedBalances using unique currency as stable key
  const rows = formattedBalances.map((balance: FormattedWalletBalance) => {
    const usdValue = (prices[balance.currency] || 0) * balance.amount;
    return (
      <WalletRow
        key={balance.currency} // Stable key instead of array index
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
```
