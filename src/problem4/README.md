# Problem 4: Three ways to sum to n (Go & TypeScript)

> [!NOTE]  
> **Requirement & Stack Discrepancy:**  
> The challenge specifications list the required technology stack for this problem as **TypeScript**. However, the initial workspace scaffolding provided Go/Golang code skeleton files (`.go` package files) inside the `src/problem4` directory.  
> 
> To ensure complete correctness and address both possible expectations, this directory has been resolved to support **both** implementations, separated into their own dedicated sub-directories with full unit test coverage.

---

## Folder Structure

```
src/problem4/
├── README.md
├── golang/
│   ├── go.mod
│   ├── solution.go
│   └── solution_test.go
└── typescript/
    ├── solution.ts
    └── solution_test.ts
```

---

## TypeScript Implementation (Required Tech Stack)

The TypeScript source code and test suite are implemented in the `src/problem4/typescript/` directory.

### Running TypeScript Tests (using Bun)

Navigate to the `typescript` directory and execute:
```bash
cd src/problem4/typescript
bun test solution_test.ts
```

---

## Go (Golang) Implementation (Placeholder Scaffolding)

The Go source code, tests, and module declarations are implemented in the `src/problem4/golang/` directory.

### Running Go Tests

Navigate to the `golang` directory and execute:
```bash
cd src/problem4/golang
go test -v .
```

---

## Complexities of the Three Summation Approaches

1. **Iterative Loop (`sum_to_n_a`)**
   - **Time Complexity:** $O(n)$ — Linear time scaling with `n`.
   - **Space Complexity:** $O(1)$ — Only a single helper counter is allocated.

2. **Mathematical Formula (`sum_to_n_b`)**
   - **Time Complexity:** $O(1)$ — Solves in constant time regardless of the size of `n`.
   - **Space Complexity:** $O(1)$ — Constant memory allocation.

3. **Recursion (`sum_to_n_c`)**
   - **Time Complexity:** $O(n)$ — Requires `n` recursive steps.
   - **Space Complexity:** $O(n)$ — Requires linear memory scaling because of the call stack frames.
